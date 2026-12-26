
import os
import pandas as pd

BASE_DIR = os.path.dirname(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
)

PRICE_PATH = os.path.join(
    BASE_DIR, "dataset", "store_prices.csv"
)

DELIVERY_PATH = os.path.join(
    BASE_DIR, "dataset", "delivery_rules_expanded.csv"
)

prices = pd.read_csv(PRICE_PATH)
delivery = pd.read_csv(DELIVERY_PATH)

prices["product_id"] = prices["product_id"].astype(str)
delivery["pincode"] = delivery["pincode"].astype(str)

prices["availability"] = (
    prices["availability"].astype(str).str.strip().str.lower()
)

delivery["serviceable"] = (
    delivery["serviceable"].astype(str).str.strip().str.lower()
)


def calculate_final_price(product_id, pincode):

    product_data = prices[
        prices["product_id"] == str(product_id)
    ]

    if product_data.empty:
        return {"error": "Product not found"}

    location_data = delivery[
        (delivery["pincode"] == str(pincode))
        & (delivery["serviceable"] == "yes")
    ]

    if location_data.empty:
        return {"error": "No delivery service available for this PIN code"}

    results = []

    for _, item in product_data.iterrows():

        if item["availability"] not in [
            "in stock", "available", "yes"
        ]:
            continue

        store_rule = location_data[
            location_data["store_name"] == item["store_name"]
        ]

        if store_rule.empty:
            continue

        price = float(item["price_inr"])
        discount_percent = float(item["discount_percent"])

        delivery_charge = float(
            store_rule.iloc[0]["delivery_charge_inr"]
        )

        discount = price * discount_percent / 100

        final_price = price - discount + delivery_charge

        results.append({
            "store_name": item["store_name"],
            "product_price": round(price, 2),
            "discount": round(discount, 2),
            "delivery_charge": round(delivery_charge, 2),
            "final_price": round(final_price, 2)
        })

    if not results:
        return {"error": "No available offers for this PIN code"}

    results.sort(key=lambda x: x["final_price"])

    return {
        "product_id": str(product_id),
        "pincode": str(pincode),
        "store_comparison": results,
        "best_store": results[0]["store_name"],
        "lowest_final_price": results[0]["final_price"]
    }
