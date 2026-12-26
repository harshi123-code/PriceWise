
import pandas as pd
import numpy as np

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# 1. Load product dataset
data = pd.read_csv("dataset/products.csv")

# 2. Remove unnecessary columns
data = data.drop(
    columns=["data_source"],
    errors="ignore"
)

# 3. Handle missing values
text_columns = [
    "product_name",
    "brand",
    "category",
    "model_variant",
    "condition"
]

for column in text_columns:
    data[column] = data[column].fillna("").astype(str)

data["base_price_inr"] = pd.to_numeric(
    data["base_price_inr"],
    errors="coerce"
)

data = data.dropna(subset=["base_price_inr"]).reset_index(drop=True)

# 4. Combine product details
data["combined_features"] = (
    data["product_name"] + " " +
    data["brand"] + " " +
    data["category"] + " " +
    data["model_variant"] + " " +
    data["condition"]
)

# 5. Convert text into numerical features
vectorizer = TfidfVectorizer(
    stop_words="english",
    ngram_range=(1, 2)
)

feature_matrix = vectorizer.fit_transform(
    data["combined_features"]
)

# 6. Calculate cosine similarity
similarity_matrix = cosine_similarity(feature_matrix)


# 7. Function to find alternatives
def find_alternatives(product_id, budget, top_n=5):

    # Find selected product
    selected = data[
        data["product_id"] == product_id
    ]

    if selected.empty:
        print("Product ID not found!")
        return

    selected_index = selected.index[0]

    selected_product = data.loc[selected_index]

    print("\nSelected Product:")
    print(selected_product["product_name"])

    print("Budget: Rs.", budget)

    # Get similarity scores
    scores = similarity_matrix[selected_index]

    # Create recommendation results
    results = data.copy()

    results["similarity_score"] = scores

    # Exclude selected product
    results = results[
        results["product_id"] != product_id
    ]

    # Filter by budget and same category
    results = results[
        (results["base_price_inr"] <= budget) &
        (results["category"] == selected_product["category"])
    ]

    # Rank by similarity
    results = results.sort_values(
        by="similarity_score",
        ascending=False
    )

    # Display top recommendations
    recommendations = results.head(top_n)

    if recommendations.empty:
        print("\nNo alternatives found within your budget.")
        return recommendations

    print("\nTop Alternative Products:\n")

    for _, product in recommendations.iterrows():

        print("--------------------------------")
        print("Product:", product["product_name"])
        print("Brand:", product["brand"])
        print("Category:", product["category"])
        print("Price: Rs.", product["base_price_inr"])
        print(
            "Similarity:",
            round(product["similarity_score"] * 100, 2),
            "%"
        )

    return recommendations


# 8. Run the recommendation system
if __name__ == "__main__":

    product_id = input(
        "Enter Product ID (example P001): "
    ).strip()

    budget = float(
        input("Enter your budget in Rs.: ")
    )

    find_alternatives(
        product_id=product_id,
        budget=budget,
        top_n=5
    )
