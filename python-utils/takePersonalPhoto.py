
import cv2
import pytesseract
import json
import re
import numpy as np

from pathlib import Path


# ==================================================
# CONFIGURATION
# ==================================================

# Run this script from the Yearbook project root
BASE_DIR = Path(".")

INPUT_DIR = BASE_DIR / "images"

OUTPUT_DIR = BASE_DIR / "output"
IMAGE_DIR = OUTPUT_DIR / "images"
DATA_DIR = OUTPUT_DIR / "data"
DEBUG_DIR = OUTPUT_DIR / "debug"

# Pages to process
PAGE_RANGE = "26-31,33-30"

# Original page dimensions
REFERENCE_WIDTH = 1462
REFERENCE_HEIGHT = 2048

# Photo mask settings
PHOTO_PADDING = 5

# Debug settings
SAVE_DEBUG = True

# OCR settings
OCR_SCALE = 2


# ==================================================
# PORTRAIT SEARCH REGIONS
# ==================================================

# Approximate search regions.
# OpenCV detects the actual portrait inside each region.

PHOTO_REGIONS = {

    "001": (80, 330, 520, 900),
    "002": (520, 330, 970, 900),
    "003": (960, 330, 1400, 900),

    "004": (80, 1080, 520, 1700),
    "005": (520, 1080, 970, 1700),
    "006": (960, 1080, 1400, 1700)

}


# Text regions belonging to each person

TEXT_REGIONS = {

    "001": (100, 870, 520, 1145),
    "002": (535, 870, 955, 1145),
    "003": (970, 870, 1390, 1145),

    "004": (100, 1655, 520, 1940),
    "005": (535, 1655, 955, 1940),
    "006": (970, 1655, 1390, 1940)

}


# ==================================================
# INITIALIZATION
# ==================================================

for folder in [IMAGE_DIR, DATA_DIR, DEBUG_DIR]:
    folder.mkdir(parents=True, exist_ok=True)


# ==================================================
# PAGE RANGE PARSER
# ==================================================

def parse_pages(page_range):

    pages = []

    for part in page_range.split(","):

        part = part.strip()

        if "-" in part:

            start, end = map(int, part.split("-"))

            step = 1 if start <= end else -1

            pages.extend(
                range(start, end + step, step)
            )

        else:
            pages.append(int(part))

    # Remove duplicates while preserving order
    return list(dict.fromkeys(pages))


# ==================================================
# COORDINATE SCALING
# ==================================================

def scale_coords(image, coords):

    height, width = image.shape[:2]

    sx = width / REFERENCE_WIDTH
    sy = height / REFERENCE_HEIGHT

    x1, y1, x2, y2 = coords

    return (
        round(x1 * sx),
        round(y1 * sy),
        round(x2 * sx),
        round(y2 * sy)
    )


# ==================================================
# OPENCV PORTRAIT DETECTION
# ==================================================

def detect_portrait(image, search_region):

    x1, y1, x2, y2 = scale_coords(
        image,
        search_region
    )

    region = image[y1:y2, x1:x2]

    if region.size == 0:
        return None

    gray = cv2.cvtColor(
        region,
        cv2.COLOR_BGR2GRAY
    )

    blurred = cv2.GaussianBlur(
        gray,
        (5, 5),
        1
    )

    edges = cv2.Canny(
        blurred,
        35,
        100
    )

    kernel = np.ones((3, 3), np.uint8)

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

    candidates = []

    for contour in contours:

        x, y, w, h = cv2.boundingRect(contour)

        # Minimum and maximum dimensions
        if h < 300:
            continue

        if w < 150 or w > 360:
            continue

        ratio = w / h

        # Portrait aspect ratio
        if not 0.45 <= ratio <= 0.75:
            continue

        area = cv2.contourArea(contour)

        if area < 1000:
            continue

        candidates.append({
            "area": area,
            "x": x,
            "y": y,
            "w": w,
            "h": h
        })

    if not candidates:
        return None

    # Prefer the largest detected contour
    best = max(
        candidates,
        key=lambda item: item["area"]
    )

    bx1 = x1 + best["x"]
    by1 = y1 + best["y"]

    bx2 = bx1 + best["w"]
    by2 = by1 + best["h"]

    height, width = image.shape[:2]

    # Add padding
    bx1 = max(0, bx1 - PHOTO_PADDING)
    by1 = max(0, by1 - PHOTO_PADDING)

    bx2 = min(width, bx2 + PHOTO_PADDING)
    by2 = min(height, by2 + PHOTO_PADDING)

    return bx1, by1, bx2, by2


# ==================================================
# ARCH MASK GENERATOR
# ==================================================

def create_arch_mask(width, height):

    mask = np.zeros(
        (height, width),
        dtype=np.uint8
    )

    # Arch radius
    radius = width // 2

    # Center of the semicircle
    center = (width // 2, radius)

    # Draw rounded top
    cv2.circle(
        mask,
        center,
        radius,
        255,
        -1,
        lineType=cv2.LINE_AA
    )

    # Draw straight bottom section
    cv2.rectangle(
        mask,
        (0, radius),
        (width - 1, height - 1),
        255,
        -1
    )

    return mask


# ==================================================
# ARCH-SHAPED PHOTO CROP
# ==================================================

def crop_arch(image, coords):

    x1, y1, x2, y2 = coords

    photo = image[y1:y2, x1:x2]

    if photo.size == 0:
        return None

    height, width = photo.shape[:2]

    # Create arch-shaped mask
    mask = create_arch_mask(
        width,
        height
    )

    # Convert BGR to BGRA
    result = cv2.cvtColor(
        photo,
        cv2.COLOR_BGR2BGRA
    )

    # Apply transparency
    result[:, :, 3] = mask

    return result


# ==================================================
# TEXT CROPPING
# ==================================================

def crop_region(image, coords):

    x1, y1, x2, y2 = scale_coords(
        image,
        coords
    )

    return image[y1:y2, x1:x2]


# ==================================================
# OCR EXTRACTION
# ==================================================

def extract_text(image):

    if image.size == 0:
        return ""

    image = cv2.resize(
        image,
        None,
        fx=OCR_SCALE,
        fy=OCR_SCALE,
        interpolation=cv2.INTER_CUBIC
    )

    gray = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2GRAY
    )

    gray = cv2.convertScaleAbs(
        gray,
        alpha=1.5,
        beta=20
    )

    text = pytesseract.image_to_string(
        gray,
        lang="eng",
        config="--oem 3 --psm 6"
    )

    return text.strip()


# ==================================================
# TEXT PARSER
# ==================================================

def parse_text(raw_text):

    lines = [
        line.strip()
        for line in raw_text.splitlines()
        if line.strip()
    ]

    instagram = ""

    for line in lines:

        match = re.search(
            r"@[\w.]+",
            line
        )

        if match:
            instagram = match.group()
            break

    location_date = ""

    for line in lines:

        if "," in line and "@" not in line:
            location_date = line
            break

    return {

        "name": lines[0] if lines else "",

        "location_date": location_date,

        "instagram": instagram,

        "quote": "",

        "text_lines": lines,

        "raw_text": raw_text

    }


# ==================================================
# PROCESS PAGE
# ==================================================

def process_page(page_number):

    page_path = INPUT_DIR / f"page_{page_number}.png"

    if not page_path.exists():

        print(f"[SKIP] Page {page_number} not found")
        return

    page = cv2.imread(str(page_path))

    if page is None:

        print(f"[ERROR] Cannot read page {page_number}")
        return

    print(f"\n[PAGE] Processing page {page_number}")

    debug_image = page.copy()

    processed = 0

    for person_id in PHOTO_REGIONS:

        unique_id = f"page_{page_number}_{person_id}"

        print(f"\n  Detecting {unique_id}")

        # ------------------------------------------
        # DETECT PORTRAIT
        # ------------------------------------------

        detected = detect_portrait(
            page,
            PHOTO_REGIONS[person_id]
        )

        if detected is None:

            print(f"  [FAILED] Portrait not detected")
            continue

        x1, y1, x2, y2 = detected

        # ------------------------------------------
        # CROP ARCH PHOTO
        # ------------------------------------------

        photo = crop_arch(
            page,
            detected
        )

        if photo is None:
            print("  [ERROR] Empty photo")
            continue

        photo_path = IMAGE_DIR / f"{unique_id}.png"

        cv2.imwrite(
            str(photo_path),
            photo
        )

        print(f"  [PHOTO] {photo_path.name}")

        # ------------------------------------------
        # OCR TEXT
        # ------------------------------------------

        text_image = crop_region(
            page,
            TEXT_REGIONS[person_id]
        )

        raw_text = extract_text(text_image)

        data = parse_text(raw_text)

        # ------------------------------------------
        # SAVE JSON
        # ------------------------------------------

        json_path = DATA_DIR / f"{unique_id}.json"

        result = {

            "id": unique_id,

            "page": page_number,

            "photo": f"{unique_id}.png",

            **data

        }

        with open(
            json_path,
            "w",
            encoding="utf-8"
        ) as file:

            json.dump(
                result,
                file,
                indent=4,
                ensure_ascii=False
            )

        print(f"  [JSON] {json_path.name}")

        # ------------------------------------------
        # DEBUG RECTANGLE
        # ------------------------------------------

        cv2.rectangle(
            debug_image,
            (x1, y1),
            (x2, y2),
            (0, 255, 0),
            3
        )

        cv2.putText(
            debug_image,
            person_id,
            (x1, max(20, y1 - 10)),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 255, 0),
            2
        )

        processed += 1

    # ----------------------------------------------
    # SAVE DEBUG IMAGE
    # ----------------------------------------------

    if SAVE_DEBUG:

        debug_path = DEBUG_DIR / f"page_{page_number}_debug.jpg"

        cv2.imwrite(
            str(debug_path),
            debug_image
        )

        print(f"\n  [DEBUG] {debug_path}")

    print(
        f"\n[DONE] Page {page_number}: "
        f"{processed}/6 portraits processed"
    )

    del page
    del debug_image


# ==================================================
# MAIN
# ==================================================

def main():

    selected_pages = parse_pages(PAGE_RANGE)

    print("=" * 50)
    print("YEARBOOK PERSONAL PHOTO EXTRACTOR")
    print("=" * 50)

    print(f"Input:  {INPUT_DIR.resolve()}")
    print(f"Output: {OUTPUT_DIR.resolve()}")

    print(f"\nSelected pages: {selected_pages}")

    for page_number in selected_pages:

        process_page(page_number)

    print("\n" + "=" * 50)
    print("PROCESSING FINISHED")
    print("=" * 50)


if __name__ == "__main__":
    main()
