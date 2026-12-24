from pathlib import Path
from pypdf import PdfReader, PdfWriter

INPUT_PDF = "EXVERTY33_Yearbook_preview.pdf"
OUTPUT_DIR = "hasil_pisah"

RANGES_STR = (
    "21-31,32-42,43-53,54-64,65-75,76-86,"
    "87-97,98-108,109-119,110-130,131-141,142-152"
)


def parse_ranges(ranges_str: str) -> list[tuple[int, int]]:
    ranges = []
    for part in ranges_str.split(","):
        part = part.strip()
        if not part:
            continue
        start_s, end_s = part.split("-", 1)
        start, end = int(start_s), int(end_s)
        if start > end:
            raise ValueError(f"Rentang tidak valid: {part}")
        ranges.append((start, end))
    return ranges


def split_pdf(input_path: str, output_dir: str, ranges_str: str) -> None:
    reader = PdfReader(input_path)
    total_pages = len(reader.pages)
    out_dir = Path(output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    ranges = parse_ranges(ranges_str)

    for idx, (start, end) in enumerate(ranges, start=1):
        if start > total_pages:
            print(f"[SKIP] {start}-{end}: melebihi total halaman PDF ({total_pages}).")
            continue

        actual_end = min(end, total_pages)
        writer = PdfWriter()

        # pypdf memakai indeks berbasis 0, sedangkan input pengguna berbasis 1
        for page_num in range(start - 1, actual_end):
            writer.add_page(reader.pages[page_num])

        out_file = out_dir / f"part_{idx:02d}_hal_{start}-{actual_end}.pdf"
        with out_file.open("wb") as f:
            writer.write(f)

        print(f"[OK] Tersimpan: {out_file} ({actual_end - start + 1} halaman)")


if __name__ == "__main__":
    split_pdf(INPUT_PDF, OUTPUT_DIR, RANGES_STR)