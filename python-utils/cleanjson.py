import json

INPUT_FILE = "output/Kelas 12.1/data.json"
OUTPUT_FILE = "output/Kelas 12.1/data clean.json"

REMOVE_KEYS = {"photo_file", "photo_base64"}

with open(INPUT_FILE, "r", encoding="utf-8") as f:
    data = json.load(f)

for group_name, people in data.items():
    for person in people:
        for key in REMOVE_KEYS:
            person.pop(key, None)

with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("Successfully removed photo_file and photo_base64!")