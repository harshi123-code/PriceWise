
import os
import joblib
import pandas as pd

BASE_DIR = os.path.dirname(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
)

DATA_PATH = os.path.join(
    BASE_DIR, "dataset", "reviews.csv"
)

MODEL_PATH = os.path.join(
    BASE_DIR, "saved_models", "review_sentiment_model.pkl"
)

reviews = pd.read_csv(DATA_PATH)

reviews["product_id"] = reviews["product_id"].astype(str)
reviews["review_text"] = reviews["review_text"].fillna("").astype(str)

saved_data = joblib.load(MODEL_PATH)

model = saved_data["model"]
vectorizer = saved_data["vectorizer"]


def analyze_reviews(product_id):

    product_reviews = reviews[
        reviews["product_id"] == str(product_id)
    ].copy()

    if product_reviews.empty:
        return {"error": "No reviews found for this product"}

    # Predict review sentiment
    review_vectors = vectorizer.transform(
        product_reviews["review_text"]
    )

    product_reviews["sentiment"] = model.predict(
        review_vectors
    )

    total = len(product_reviews)

    positive = (
        product_reviews["sentiment"] == "Positive"
    ).sum()

    negative = (
        product_reviews["sentiment"] == "Negative"
    ).sum()

    neutral = (
        product_reviews["sentiment"] == "Neutral"
    ).sum()

    average_rating = float(
        product_reviews["rating"].mean()
    )

    positive_percentage = positive / total * 100
    negative_percentage = negative / total * 100
    neutral_percentage = neutral / total * 100

    reliability_score = (
        0.6 * (average_rating / 5 * 100)
        + 0.4 * positive_percentage
    )

    # Basic keyword-based complaint identification
    complaint_keywords = [
        "battery", "camera", "display",
        "performance", "quality", "price",
        "sound", "charging", "heating", "durability"
    ]

    negative_reviews = product_reviews[
        product_reviews["sentiment"] == "Negative"
    ]

    complaint_counts = {}

    for keyword in complaint_keywords:

        count = negative_reviews["review_text"].str.contains(
            keyword, case=False, regex=False
        ).sum()

        if count > 0:
            complaint_counts[keyword] = int(count)

    positive_reviews = product_reviews[
        product_reviews["sentiment"] == "Positive"
    ]
    positive_feature_counts = {}
    for keyword in complaint_keywords:
        count = positive_reviews["review_text"].str.contains(
            keyword, case=False, regex=False
        ).sum()
        if count > 0:
            positive_feature_counts[keyword] = int(count)

    return {
        "product_id": str(product_id),
        "total_reviews": total,
        "average_rating": round(average_rating, 2),
        "positive_percentage": round(positive_percentage, 2),
        "negative_percentage": round(negative_percentage, 2),
        "neutral_percentage": round(neutral_percentage, 2),
        "reliability_score": round(reliability_score, 2),
        "common_complaints": complaint_counts,
        "positive_feature_mentions": dict(
            sorted(positive_feature_counts.items(), key=lambda item: item[1], reverse=True)
        )
    }
