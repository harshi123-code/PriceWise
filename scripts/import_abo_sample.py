import argparse
import csv
import gzip
import json
import shutil
import tarfile
import tempfile
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
ARCHIVE_URL = "https://amazon-berkeley-objects.s3.amazonaws.com/archives/abo-listings.tar"
DATASET_URL = "https://amazon-berkeley-objects.s3.amazonaws.com/index.html"
IMAGE_URL = "https://m.media-amazon.com/images/I/{}._AC_US256_.jpg"
OUTPUT_CSV = ROOT / "dataset" / "abo_products_sample.csv"
OUTPUT_IMAGES = ROOT / "frontend" / "public" / "abo-images"

SAMPLE_GROUPS = (
    ("Mobile accessories", 4, {"CELLULAR_PHONE_CASE", "PHONE_ACCESSORY"}),
    ("Audio", 4, {"HEADPHONES", "SPEAKERS", "PORTABLE_AUDIO", "COMPUTER_SPEAKER"}),
    ("Footwear", 4, {"SHOES", "BOOT", "SANDAL"}),
    ("Furniture & decor", 4, {"HOME_FURNITURE_AND_DECOR", "CHAIR", "TABLE", "SOFA"}),
    ("Lighting", 4, {"HOME_LIGHTING_AND_LAMPS", "LIGHT_BULB"}),
    ("Watches", 3, {"WATCH"}),
    ("Kitchen appliances", 3, {"FOOD_BLENDER"}),
)

CSV_FIELDS = (
    "item_id",
    "product_name",
    "brand",
    "category",
    "product_type",
    "model_name",
    "model_number",
    "color",
    "marketplace",
    "image_id",
    "image_filename",
    "source_dataset",
    "license",
)


def localized_value(value, language="en_US"):
    if not isinstance(value, list):
        return str(value or "")
    return next(
        (str(entry.get("value") or "") for entry in value
         if isinstance(entry, dict) and entry.get("language_tag") == language),
        "",
    )


def product_type_value(value):
    if isinstance(value, list):
        return ",".join(
            str(entry.get("value") or "") if isinstance(entry, dict) else str(entry)
            for entry in value
        )
    if isinstance(value, dict):
        return str(value.get("value") or "")
    return str(value or "")


def read_listings(archive_path):
    candidates = {name: [] for name, _, _ in SAMPLE_GROUPS}

    with tarfile.open(archive_path, "r:") as archive:
        for member in archive.getmembers():
            if not member.name.endswith(".json.gz"):
                continue
            member_stream = archive.extractfile(member)
            if member_stream is None:
                raise OSError(f"Could not read archive member: {member.name}")

            with gzip.GzipFile(fileobj=member_stream) as stream:
                for line in stream:
                    listing = json.loads(line)
                    if listing.get("country") not in ("US", None):
                        continue

                    title = localized_value(listing.get("item_name"))
                    image_id = str(listing.get("main_image_id") or "")
                    if not title or not image_id or not listing.get("item_id"):
                        continue

                    product_type = product_type_value(listing.get("product_type"))
                    for category, _, matching_types in SAMPLE_GROUPS:
                        if product_type in matching_types:
                            candidates[category].append({
                                "item_id": str(listing["item_id"]),
                                "product_name": title,
                                "brand": localized_value(listing.get("brand")),
                                "category": category,
                                "product_type": product_type,
                                "model_name": localized_value(listing.get("model_name")),
                                "model_number": localized_value(listing.get("model_number")),
                                "color": localized_value(listing.get("color")),
                                "marketplace": str(listing.get("marketplace") or "Amazon"),
                                "image_id": image_id,
                                "image_filename": f"{listing['item_id']}.jpg",
                                "source_dataset": "Amazon Berkeley Objects",
                                "license": "CC BY 4.0",
                            })

    selected = []
    seen_item_ids = set()
    seen_image_ids = set()
    for category, sample_count, _ in SAMPLE_GROUPS:
        eligible = sorted(candidates[category], key=lambda item: item["item_id"])
        added = 0
        for item in eligible:
            if item["item_id"] in seen_item_ids or item["image_id"] in seen_image_ids:
                continue
            selected.append(item)
            seen_item_ids.add(item["item_id"])
            seen_image_ids.add(item["image_id"])
            added += 1
            if added == sample_count:
                break
        if added != sample_count:
            raise ValueError(
                f"Expected {sample_count} unique English samples for {category}, found {added}"
            )

    return selected


def download_archive(destination):
    request = Request(ARCHIVE_URL, headers={"User-Agent": "PriceWiseAI/1.0"})
    with urlopen(request, timeout=60) as response, destination.open("wb") as output:
        shutil.copyfileobj(response, output)


def download_image(item):
    OUTPUT_IMAGES.mkdir(parents=True, exist_ok=True)
    target = OUTPUT_IMAGES / item["image_filename"]
    if target.is_file() and target.stat().st_size:
        return

    encoded_id = quote(item["image_id"], safe="-")
    image_url = IMAGE_URL.format(encoded_id)
    request = Request(image_url, headers={"User-Agent": "PriceWiseAI/1.0"})
    with urlopen(request, timeout=30) as response:
        content_type = response.headers.get_content_type()
        if not content_type.startswith("image/"):
            raise ValueError(f"Unexpected image content type for {item['item_id']}: {content_type}")
        data = response.read()

    if not data:
        raise ValueError(f"Empty image response for {item['item_id']}")
    target.write_bytes(data)


def main():
    parser = argparse.ArgumentParser(description="Import a small, image-backed ABO product sample.")
    parser.add_argument(
        "--archive",
        type=Path,
        help="Use an already downloaded abo-listings.tar instead of downloading it.",
    )
    args = parser.parse_args()

    if args.archive:
        archive_path = args.archive.resolve()
        if not archive_path.is_file():
            raise FileNotFoundError(f"ABO archive not found: {archive_path}")
        selected = read_listings(archive_path)
    else:
        with tempfile.TemporaryDirectory(prefix="pricewise-abo-") as temp_dir:
            archive_path = Path(temp_dir) / "abo-listings.tar"
            download_archive(archive_path)
            selected = read_listings(archive_path)

    for index, item in enumerate(selected, start=1):
        download_image(item)
        print(f"Downloaded {index}/{len(selected)}: {item['item_id']} - {item['product_name'][:70]}")

    OUTPUT_CSV.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT_CSV.open("w", newline="", encoding="utf-8") as output:
        writer = csv.DictWriter(output, fieldnames=CSV_FIELDS)
        writer.writeheader()
        writer.writerows(selected)

    print(f"Imported {len(selected)} products to {OUTPUT_CSV}")
    print(f"Images saved under {OUTPUT_IMAGES}")
    print(f"Source: {DATASET_URL} (Amazon.com, CC BY 4.0)")


if __name__ == "__main__":
    main()
