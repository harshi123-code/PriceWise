import os
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = os.path.dirname(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
)

DATA_PATH = os.path.join(
    BASE_DIR, "dataset", "real_products.csv"
)

products = pd.read_csv(DATA_PATH)

products = products.drop(
    columns=["data_source"],
    errors="ignore"
)

products["base_price_inr"] = pd.to_numeric(
    products["base_price_inr"], errors="coerce"
)

products = products.dropna(
    subset=["base_price_inr"]
).copy()

text_columns = [
    "product_name",
    "brand",
    "category",
    "model_variant",
    "condition"
]

for column in text_columns:
    products[column] = products[column].fillna("").astype(str)

products["features"] = products[text_columns].agg(" ".join, axis=1)

vectorizer = TfidfVectorizer(
    stop_words="english",
    ngram_range=(1, 2)
)

tfidf_matrix = vectorizer.fit_transform(products["features"])
similarity_matrix = cosine_similarity(tfidf_matrix)


def find_alternatives(product_id, budget, top_n=5):
    matches = products[
        products["product_id"].astype(str) == str(product_id)
    ]

    if matches.empty:
        return {"error": "Product not found"}

    index = matches.index[0]
    selected = matches.iloc[0]
    position = products.index.get_loc(index)
    scores = list(enumerate(similarity_matrix[position]))

    results = []

    for row_position, score in scores:
        if row_position == position:
            continue

        candidate = products.iloc[row_position]

        if candidate["category"] != selected["category"]:
            continue

        if candidate["base_price_inr"] > budget:
            continue

        results.append({
            "product_id": candidate["product_id"],
            "product_name": candidate["product_name"],
            "brand": candidate["brand"],
            "price": float(candidate["base_price_inr"]),
            "similarity": round(float(score), 3)
        })

    results.sort(
        key=lambda x: x["similarity"],
        reverse=True
    )

    return results[:top_n]
