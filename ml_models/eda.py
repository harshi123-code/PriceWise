
import pandas as pd

# Load all four CSV files
products = pd.read_csv("dataset/products.csv")
store_prices = pd.read_csv("dataset/store_prices.csv")
historical_prices = pd.read_csv("dataset/historical_prices.csv")
reviews = pd.read_csv("dataset/reviews.csv")

# 1. Display dataset sizes
print("PRODUCT DATA:", products.shape)
print("STORE PRICE DATA:", store_prices.shape)
print("HISTORICAL PRICE DATA:", historical_prices.shape)
print("REVIEWS DATA:", reviews.shape)

# 2. Display first five records
print("\nProducts:")
print(products.head())

print("\nStore Prices:")
print(store_prices.head())

# 3. Check missing values
print("\nMissing values in products:")
print(products.isnull().sum())

print("\nMissing values in store prices:")
print(store_prices.isnull().sum())

print("\nMissing values in historical prices:")
print(historical_prices.isnull().sum())

print("\nMissing values in reviews:")
print(reviews.isnull().sum())

# 4. Display available shopping websites
print("\nShopping Websites:")
print(store_prices["store_name"].unique())
