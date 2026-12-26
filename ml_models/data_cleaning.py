
import pandas as pd

# Load all datasets
products = pd.read_csv("dataset/products.csv")
store_prices = pd.read_csv("dataset/store_prices.csv")
historical_prices = pd.read_csv("dataset/historical_prices.csv")
reviews = pd.read_csv("dataset/reviews.csv")

# Remove duplicate records
products = products.drop_duplicates()
store_prices = store_prices.drop_duplicates()
historical_prices = historical_prices.drop_duplicates()
reviews = reviews.drop_duplicates()

# Clean products
products = products.dropna(subset=["product_id"])

# Clean store prices
store_prices = store_prices.dropna(
    subset=["product_id", "price_inr"]
)

store_prices["price_inr"] = pd.to_numeric(
    store_prices["price_inr"], errors="coerce"
)

store_prices = store_prices.dropna(subset=["price_inr"])
store_prices = store_prices[store_prices["price_inr"] > 0]

# Clean historical prices
historical_prices = historical_prices.dropna(
    subset=["product_id", "price_inr"]
)

historical_prices["price_inr"] = pd.to_numeric(
    historical_prices["price_inr"], errors="coerce"
)

historical_prices = historical_prices.dropna(
    subset=["price_inr"]
)

historical_prices = historical_prices[
    historical_prices["price_inr"] > 0
]

# Clean reviews
reviews = reviews.dropna(
    subset=["product_id", "review_text"]
)

# Save cleaned datasets
products.to_csv("dataset/clean_products.csv", index=False)

store_prices.to_csv(
    "dataset/clean_store_prices.csv", index=False
)

historical_prices.to_csv(
    "dataset/clean_historical_prices.csv", index=False
)

reviews.to_csv(
    "dataset/clean_reviews.csv", index=False
)

print("\nDATA CLEANING COMPLETED!")

print("Products:", len(products))
print("Store prices:", len(store_prices))
print("Historical prices:", len(historical_prices))
print("Reviews:", len(reviews))
