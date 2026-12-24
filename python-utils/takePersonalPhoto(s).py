
import cv2
import json
import re
import numpy as np
import pytesseract

from pathlib import Path


# ============================================================
# CONFIGURATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

INPUT_DIR = BASE_DIR / "images"
OUTPUT_DIR = BASE_DIR / "output"

PAGE_RANGE = "26-31,37-42,48-53,59-64,70-75,81-86,91-97,103-108,114-119,125-130,136-141,147-152"

REFERENCE_WIDTH = 1462
REFERENCE_HEIGHT = 2048

# Preview
SHOW_PREVIEW = True
WINDOW_NAME = "Yearbook Processing"

MAX_WIDTH = 650
MAX_HEIGHT = 500
PREVIEW_DELAY = 10

# OCR
OCR_LANGUAGE = "eng+id"  # Use "eng+ind" if Indonesian language is installed

STOP = object()


# ============================================================
# PERSON REGIONS
# ============================================================

PHOTO_REGIONS = {
    "001": (80, 330, 520, 900),
    "002": (520, 330, 970, 900),
    "003": (960, 330, 1400, 900),

    "004": (80, 1080, 520, 1700),
    "005": (520, 1080, 970, 1700),
    "006": (960, 1080, 1400, 1700),
}

TEXT_REGIONS = {
    "001": (100, 870, 520, 1145),
    "002": (535, 870, 955, 1145),
    "003": (970, 870, 1390, 1145),

    "004": (100, 1655, 520, 1940),
    "005": (535, 1655, 955, 1940),
    "006": (970, 1655, 1390, 1940),
}


# ============================================================
# CLASS FOLDER
# ============================================================

def get_output_dirs(page_number):

    if 21 <= page_number <= 31:
        class_name = "Kelas 12.1"

    elif 33 <= page_number <= 35:
        class_name = "Kelas 12.2"

    else:
        print(f"[SKIPPED] Unknown class for page {page_number}")
        return None, None

    class_dir = OUTPUT_DIR / class_name

    image_dir = class_dir / "images"
    data_dir = class_dir / "data"

    image_dir.mkdir(
        parents=True,
        exist_ok=True
    )

    data_dir.mkdir(
        parents=True,
        exist_ok=True
    )

    return image_dir, data_dir


# ============================================================
# PREVIEW
# ============================================================

def show_step(title, image):

    if not SHOW_PREVIEW:
        return True

    if image is None or image.size == 0:
        return True

    height, width = image.shape[:2]

    scale = min(
        MAX_WIDTH / width,
        MAX_HEIGHT / height,
        1.0
    )

    new_width = int(width * scale)
    new_height = int(height * scale)

    preview = cv2.resize(
        image,
        (new_width, new_height),
        interpolation=cv2.INTER_AREA
    )

    cv2.setWindowTitle(
        WINDOW_NAME,
        title
    )

    cv2.imshow(
        WINDOW_NAME,
        preview
    )

    key = cv2.waitKey(PREVIEW_DELAY) & 0xFF

    return key != ord("q")


# ============================================================
# PAGE RANGE
# ============================================================

def parse_pages(page_range):

    pages = []

    for part in page_range.split(","):

        part = part.strip()

        if "-" in part:

            start, end = map(
                int,
                part.split("-")
            )

            step = 1 if start <= end else -1

            pages.extend(
                range(start, end + step, step)
            )

        else:
            pages.append(int(part))

    return sorted(set(pages))


# ============================================================
# SCALE COORDINATES
# ============================================================

def scale_coords(image, coords):

    height, width = image.shape[:2]

    sx = width / REFERENCE_WIDTH
    sy = height / REFERENCE_HEIGHT

    x1, y1, x2, y2 = coords

    return (
        int(x1 * sx),
        int(y1 * sy),
        int(x2 * sx),
        int(y2 * sy)
    )


# ============================================================
# DETECT PORTRAIT
# ============================================================

def detect_portrait(image, search_region, person_id):

    x1, y1, x2, y2 = scale_coords(
        image,
        search_region
    )

    region = image[y1:y2, x1:x2]

    if region.size == 0:
        print(f"[FAILED] Empty region: {person_id}")
        return None

    if not show_step(
        f"{person_id} - Search Region",
        region
    ):
        return STOP

    gray = cv2.cvtColor(
        region,
        cv2.COLOR_BGR2GRAY
    )

    edges = cv2.Canny(
        gray,
        60,
        150
    )

    kernel = np.ones(
        (3, 3),
        dtype=np.uint8
    )

    edges = cv2.dilate(
        edges,
        kernel,
        iterations=1
    )

    contours, _ = cv2.findContours(
        edges,
        cv2.RETR_LIST,
        cv2.CHAIN_APPROX_SIMPLE
    )

    contour_image = region.copy()

    cv2.drawContours(
        contour_image,
        contours,
        -1,
        (0, 255, 0),
        2
    )

    if not show_step(
        f"{person_id} - Contours",
        contour_image
    ):
        return STOP

    candidates = []

    for contour in contours:

        area = cv2.contourArea(contour)

        x, y, w, h = cv2.boundingRect(contour)

        ratio = w / float(h) if h else 0

        if (
            h >= 300
            and 150 <= w <= 360
            and 0.45 <= ratio <= 0.75
            and area >= 1000
        ):
            candidates.append(contour)

    if not candidates:
        print(f"[FAILED] No portrait detected: {person_id}")
        return None

    best_contour = max(
        candidates,
        key=cv2.contourArea
    )

    selected_image = region.copy()

    cv2.drawContours(
        selected_image,
        [best_contour],
        -1,
        (0, 0, 255),
        3
    )

    if not show_step(
        f"{person_id} - Selected Border",
        selected_image
    ):
        return STOP

    bx, by, bw, bh = cv2.boundingRect(
        best_contour
    )

    return (
        x1 + bx,
        y1 + by,
        x1 + bx + bw,
        y1 + by + bh
    )


# ============================================================
# ARCH MASK
# ============================================================

def create_arch_mask(width, height):

    mask = np.zeros(
        (height, width),
        dtype=np.uint8
    )

    radius = width // 2

    cv2.circle(
        mask,
        (width // 2, radius),
        radius,
        255,
        -1
    )

    cv2.rectangle(
        mask,
        (0, radius),
        (width - 1, height - 1),
        255,
        -1
    )

    return mask


# ============================================================
# CROP PORTRAIT
# ============================================================

def crop_arch(image, coords, person_id):

    x1, y1, x2, y2 = coords

    crop = image[y1:y2, x1:x2].copy()

    if crop.size == 0:
        return None

    if not show_step(
        f"{person_id} - Cropping",
        crop
    ):
        return STOP

    height, width = crop.shape[:2]

    mask = create_arch_mask(
        width,
        height
    )

    result = cv2.cvtColor(
        crop,
        cv2.COLOR_BGR2BGRA
    )

    result[:, :, 3] = mask

    # Preview on white background
    preview = crop.copy()

    preview[mask == 0] = 255

    if not show_step(
        f"{person_id} - Final Crop",
        preview
    ):
        return STOP

    return result


# ============================================================
# CROP TEXT
# ============================================================

def crop_text(image, coords):

    x1, y1, x2, y2 = scale_coords(
        image,
        coords
    )

    return image[y1:y2, x1:x2].copy()


# ============================================================
# OCR PREPROCESSING
# ============================================================

def prepare_ocr_images(text_image):

    if text_image is None or text_image.size == 0:
        return []

    if len(text_image.shape) == 3:

        gray = cv2.cvtColor(
            text_image,
            cv2.COLOR_BGR2GRAY
        )

    else:
        gray = text_image.copy()

    # Enlarge text
    gray = cv2.resize(
        gray,
        None,
        fx=3,
        fy=3,
        interpolation=cv2.INTER_CUBIC
    )

    # Local contrast enhancement
    clahe = cv2.createCLAHE(
        clipLimit=2.0,
        tileGridSize=(8, 8)
    )

    enhanced = clahe.apply(gray)

    # Sharpen
    kernel = np.array([
        [0, -1, 0],
        [-1, 5, -1],
        [0, -1, 0]
    ], dtype=np.float32)

    sharpened = cv2.filter2D(
        enhanced,
        -1,
        kernel
    )

    # Otsu threshold
    _, otsu = cv2.threshold(
        sharpened,
        0,
        255,
        cv2.THRESH_BINARY + cv2.THRESH_OTSU
    )

    # Adaptive threshold
    adaptive = cv2.adaptiveThreshold(
        sharpened,
        255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY,
        31,
        11
    )

    return [
        ("Enhanced", enhanced),
        ("Sharpened", sharpened),
        ("Otsu", otsu),
        ("Adaptive", adaptive)
    ]


# ============================================================
# OCR
# ============================================================

def extract_text(text_image):

    processed_images = prepare_ocr_images(
        text_image
    )

    if not processed_images:
        return ""

    best_text = ""
    best_confidence = -1.0
    best_method = ""

    configs = [
        "--oem 3 --psm 6",
        "--oem 3 --psm 11"
    ]

    for method_name, processed in processed_images:

        padded = cv2.copyMakeBorder(
            processed,
            30, 30, 30, 30,
            cv2.BORDER_CONSTANT,
            value=255
        )

        for config in configs:

            try:

                result = pytesseract.image_to_data(
                    padded,
                    lang=OCR_LANGUAGE,
                    config=config,
                    output_type=pytesseract.Output.DICT
                )

                words = []
                confidences = []

                for word, confidence in zip(
                    result["text"],
                    result["conf"]
                ):

                    word = word.strip()

                    try:
                        confidence = float(confidence)
                    except (ValueError, TypeError):
                        continue

                    if word and confidence >= 0:
                        words.append(word)
                        confidences.append(confidence)

                if not words:
                    continue

                average_confidence = (
                    sum(confidences) / len(confidences)
                )

                text = " ".join(words)

                if average_confidence > best_confidence:

                    best_confidence = average_confidence
                    best_text = text
                    best_method = f"{method_name} / {config}"

            except pytesseract.TesseractError as error:

                print(f"[OCR ERROR] {error}")

    print(f"[OCR METHOD] {best_method}")
    print(f"[OCR CONFIDENCE] {best_confidence:.1f}%")
    print(f"[OCR TEXT] {best_text}")

    return best_text.strip()


# ============================================================
# PARSE OCR DATA
# ============================================================

def parse_person_data(raw_text):

    lines = [
        line.strip()
        for line in raw_text.splitlines()
        if line.strip()
    ]

    name = lines[0] if lines else ""

    location = ""
    instagram = ""
    quote = ""

    for line in lines:

        if "," in line and not location:
            location = line

        match = re.search(
            r"@[\w.]+",
            line
        )

        if match:
            instagram = match.group(0)

    return {
        "name": name,
        "location": location,
        "instagram": instagram,
        "quote": quote,
        "raw_text": raw_text,
        "text_lines": lines
    }


# ============================================================
# PROCESS PERSON
# ============================================================

def process_person(
    image,
    page_number,
    person_id,
    photo_region,
    text_region,
    image_dir,
    data_dir
):

    unique_id = f"page_{page_number}_{person_id}"

    print(f"\n[PROCESSING] {unique_id}")

    # Detect portrait
    coords = detect_portrait(
        image,
        photo_region,
        unique_id
    )

    if coords is STOP:
        return False

    if coords is None:
        return True

    # Crop portrait
    photo = crop_arch(
        image,
        coords,
        unique_id
    )

    if photo is STOP:
        return False

    if not isinstance(photo, np.ndarray):
        print(f"[FAILED] Invalid portrait: {unique_id}")
        return True

    # Save portrait
    photo_path = image_dir / f"{unique_id}.webp"

    saved = cv2.imwrite(
        str(photo_path),
        photo,
        [cv2.IMWRITE_WEBP_QUALITY, 100]
    )

    if not saved:
        print(f"[FAILED] Could not save: {photo_path}")
        return True

    print(f"[SAVED] {photo_path}")

    # OCR
    text_crop = crop_text(
        image,
        text_region
    )

    if not show_step(
        f"{unique_id} - Text Region",
        text_crop
    ):
        return False

    raw_text = extract_text(text_crop)

    data = parse_person_data(raw_text)

    data["id"] = unique_id
    data["page"] = page_number
    data["photo"] = str(photo_path)

    # Save JSON
    json_path = data_dir / f"{unique_id}.json"

    with open(
        json_path,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            data,
            file,
            indent=4,
            ensure_ascii=False
        )

    print(f"[SAVED] {json_path}")
    print(f"[NAME] {data['name']}")

    return True


# ============================================================
# PROCESS PAGE
# ============================================================

def process_page(page_number):

    page_path = INPUT_DIR / f"page_{page_number}.png"

    print(f"\n{'=' * 45}")
    print(f"[PAGE] {page_number}")
    print(f"{'=' * 45}")

    if not page_path.exists():

        print(f"[FAILED] Page not found: {page_path}")
        return True

    image = cv2.imread(
        str(page_path)
    )

    if image is None:

        print(f"[FAILED] Cannot read: {page_path}")
        return True

    image_dir, data_dir = get_output_dirs(
        page_number
    )

    if image_dir is None:
        return True

    if not show_step(
        f"Page {page_number} - Original",
        image
    ):
        return False

    for person_id, photo_region in PHOTO_REGIONS.items():

        success = process_person(
            image,
            page_number,
            person_id,
            photo_region,
            TEXT_REGIONS[person_id],
            image_dir,
            data_dir
        )

        if not success:
            return False

    return True


# ============================================================
# MAIN
# ============================================================

def main():

    pages = parse_pages(
        PAGE_RANGE
    )

    print("=" * 45)
    print("YEARBOOK PROCESSOR")
    print("=" * 45)

    print(f"Pages: {pages}")
    print(f"Input: {INPUT_DIR}")
    print(f"Output: {OUTPUT_DIR}")

    if SHOW_PREVIEW:

        cv2.namedWindow(
            WINDOW_NAME,
            cv2.WINDOW_NORMAL
        )

    for page_number in pages:

        success = process_page(
            page_number
        )

        if not success:

            print("\n[STOPPED BY USER]")
            break

    cv2.destroyAllWindows()

    print("\n[DONE] Processing finished.")


if __name__ == "__main__":
    main()
