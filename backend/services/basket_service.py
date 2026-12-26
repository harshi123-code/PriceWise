
import os
import pandas as pd
from itertools import product

BASE_DIR = os.path.dirname(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
)

DATA_PATH = os.path.join(
    BASE_DIR, "dataset", "store_prices.csv"
)

data = pd.read_csv(DATA_PATH)

data["product_id"] = data["product_id"].astype(str)

data["availability"] = (
    data["availability"].astype(str).str.strip().str.lower()
)

data["price_inr"] = pd.to_numeric(
    data["price_inr"], errors="coerce"
)

data["delivery_charge_inr"] = pd.to_numeric(
    data["delivery_charge_inr"], errors="coerce"
).fillna(0)
discount_values = data["discount_percent"] if "discount_percent" in data else pd.Series(0, index=data.index)
data["discount_percent"] = pd.to_numeric(discount_values, errors="coerce").fillna(0)
data["discount_amount"] = data["price_inr"] * data["discount_percent"] / 100

data["final_price"] = (
    data["price_inr"] - data["discount_amount"] + data["delivery_charge_inr"]
)

data = data.dropna(subset=["final_price"])


def optimize_basket(product_ids):

    options = []

    for product_id in product_ids:

        product_data = data[
            (data["product_id"] == str(product_id))
            & (data["availability"].isin(
                ["in stock", "available", "yes"]
            ))
        ]

        if product_data.empty:
            return {
                "error": f"No available offer for {product_id}"
            }

        options.append(
            product_data[
                ["product_id", "store_name", "price_inr", "discount_percent",
                 "discount_amount", "delivery_charge_inr", "final_price"]
            ].to_dict("records")
        )

    best_cost = float("inf")
    best_combination = None

    for combination in product(*options):

        total_cost = sum(
            item["final_price"] for item in combination
        )

        if total_cost < best_cost:
            best_cost = total_cost
            best_combination = combination

    items = []

    for item in best_combination:

        items.append({
            "product_id": item["product_id"],
            "store_name": item["store_name"],
            "product_price": round(float(item["price_inr"]), 2),
            "discount_percent": round(float(item["discount_percent"]), 2),
            "discount_amount": round(float(item["discount_amount"]), 2),
            "delivery_charge": round(
                float(item["delivery_charge_inr"]), 2
            ),
            "final_price": round(float(item["final_price"]), 2)
        })

    return {
        "selected_products": items,
        "total_basket_cost": round(float(best_cost), 2)
    }
