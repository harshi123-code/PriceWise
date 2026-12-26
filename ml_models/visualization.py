
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import os

# Load cleaned store price dataset
prices = pd.read_csv("dataset/clean_store_prices.csv")

# Display column names
print("Columns:", prices.columns.tolist())

# Select first product
product_id = prices["product_id"].iloc[0]

# Filter product details
product_data = prices[
    prices["product_id"] == product_id
]

# Display prices
print("\nProduct ID:", product_id)
print(product_data[["store_name", "price_inr"]])

# Create folder for graphs
os.makedirs("visualizations", exist_ok=True)

# Create bar graph
plt.figure(figsize=(10, 6))

sns.barplot(
    data=product_data,
    x="store_name",
    y="price_inr"
)

plt.title("Product Price Comparison Across Shopping Websites")
plt.xlabel("Shopping Websites")
plt.ylabel("Price (INR)")
plt.xticks(rotation=15)
plt.tight_layout()

# Save graph
plt.savefig("visualizations/price_comparison.png")

plt.show()

print("\nPrice comparison graph created successfully!")
