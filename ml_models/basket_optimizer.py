
import pandas as pd
from itertools import product
import os

# Load store price dataset
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

file_path = os.path.join(
    BASE_DIR, "dataset", "store_prices.csv"
)

data = pd.read_csv(file_path)

# Remove unavailable products
data["availability"] = (
    data["availability"].astype(str).str.lower().str.strip()
)

data = data[
    data["availability"].isin(["in stock", "available", "yes"])
].copy()

# Calculate final item price
data["final_price"] = (
    pd.to_numeric(data["price_inr"], errors="coerce")
    + pd.to_numeric(data["delivery_charge_inr"], errors="coerce").fillna(0)
)

data = data.dropna(subset=["product_id", "final_price"])


def optimize_basket(product_ids):

    options = []

    for product_id in product_ids:

        product_data = data[
            data["product_id"].astype(str) == str(product_id)
        ]

        if product_data.empty:
            print(f"No available offer found for {product_id}")
            return

        options.append(
            product_data[
                ["product_id", "store_name", "final_price"]
            ].to_dict("records")
        )

    best_cost = float("inf")
    best_combination = None

    # Compare all possible store combinations
    for combination in product(*options):

        total_cost = sum(
            item["final_price"] for item in combination
        )

        if total_cost < best_cost:
            best_cost = total_cost
            best_combination = combination

    print("\n===== SMART BASKET RESULT =====")

    for item in best_combination:
        print(
            f'{item["product_id"]} | '
            f'{item["store_name"]} | '
            f'₹{item["final_price"]:.2f}'
        )

    print("\nMinimum Basket Cost: ₹", round(best_cost, 2))


if __name__ == "__main__":

    print("Enter product IDs separated by commas.")
    print("Example: P001,P002,P003")

    user_input = input("Product IDs: ")

    product_ids = [
        item.strip()
        for item in user_input.split(",")
        if item.strip()
    ]

    if product_ids:
        optimize_basket(product_ids)
    else:
        print("Please enter at least one product ID.")
