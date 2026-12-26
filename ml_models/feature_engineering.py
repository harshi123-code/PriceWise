
import pandas as pd

# Load cleaned dataset
prices = pd.read_csv("dataset/clean_store_prices.csv")

# Convert columns to numeric
prices["price_inr"] = pd.to_numeric(
    prices["price_inr"], errors="coerce"
)

prices["delivery_charge_inr"] = pd.to_numeric(
    prices["delivery_charge_inr"], errors="coerce"
)

prices["discount_percent"] = pd.to_numeric(
    prices["discount_percent"], errors="coerce"
)

# Handle missing values
prices["delivery_charge_inr"] = prices[
    "delivery_charge_inr"
].fillna(0)

prices["discount_percent"] = prices[
    "discount_percent"
].fillna(0)

# Feature 1: Final price
prices["final_price"] = (
    prices["price_inr"] + prices["delivery_charge_inr"]
)

# Feature 2: Estimated original price
prices["original_price"] = (
    prices["price_inr"] /
    (1 - prices["discount_percent"] / 100).replace(0, 1)
)

# Feature 3: Discount amount
prices["discount_amount"] = (
    prices["original_price"] - prices["price_inr"]
)

# Feature 4: Store encoding
prices = pd.get_dummies(
    prices,
    columns=["store_name"],
    dtype=int
)

# Save engineered dataset
prices.to_csv(
    "dataset/feature_engineered_prices.csv",
    index=False
)

print("FEATURE ENGINEERING COMPLETED!")
print(prices.head())
print("\nNew columns:")
print(prices.columns.tolist())
