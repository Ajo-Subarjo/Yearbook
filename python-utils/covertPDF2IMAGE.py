import pdf2image
from pathlib import Path

pdf_path = "EXVERTY33_Yearbook_preview.pdf"
output_dir = Path("images")
output_dir.mkdir(exist_ok=True)

pages = pdf2image.convert_from_path(
    pdf_path,
    dpi=200
)

for i, page in enumerate(pages, start=1):
    page.save(output_dir / f"page_{i}.png", "PNG")

print("Done!")