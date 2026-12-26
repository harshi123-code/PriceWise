
import pandas as pd
import numpy as np
import os
import joblib

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report


# 1. Load reviews dataset
data = pd.read_csv("dataset/reviews.csv")

# 2. Remove unnecessary columns
data = data.drop(
    columns=["data_source"],
    errors="ignore"
)

# 3. Handle missing values
data["review_text"] = data["review_text"].fillna("").astype(str)

data["rating"] = pd.to_numeric(
    data["rating"], errors="coerce"
)

data = data.dropna(
    subset=["review_text", "rating", "product_id"]
).copy()

data = data[data["review_text"].str.strip() != ""]

# 4. Convert ratings into sentiment labels
def get_sentiment(rating):

    if rating >= 4:
        return "Positive"

    elif rating <= 2:
        return "Negative"

    else:
        return "Neutral"


data["sentiment"] = data["rating"].apply(get_sentiment)

# 5. Display sentiment distribution
print("\nSentiment Distribution:")
print(data["sentiment"].value_counts())

# 6. Convert review text into numerical features
vectorizer = TfidfVectorizer(
    stop_words="english",
    max_features=3000,
    ngram_range=(1, 2)
)

X = vectorizer.fit_transform(data["review_text"])

y = data["sentiment"]

# 7. Train-test split
if len(data) < 10:
    raise ValueError("Not enough reviews to train the model.")

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# 8. Create Logistic Regression model
model = LogisticRegression(
    max_iter=1000,
    class_weight="balanced",
    random_state=42
)

# 9. Train model
print("\nTraining sentiment model...")

model.fit(X_train, y_train)

# 10. Predict sentiment
predictions = model.predict(X_test)

# 11. Evaluate model
accuracy = accuracy_score(y_test, predictions)

print("\nModel Accuracy:", round(accuracy * 100, 2), "%")

print("\nClassification Report:")
print(classification_report(y_test, predictions, zero_division=0))

# 12. Create saved model folder
os.makedirs("saved_models", exist_ok=True)

# 13. Save model and vectorizer
joblib.dump(
    {
        "model": model,
        "vectorizer": vectorizer
    },
    "saved_models/review_sentiment_model.pkl"
)

print("\nSentiment model saved successfully!")


# 14. Calculate product reliability score
def calculate_reliability(product_id):

    product_reviews = data[
        data["product_id"] == product_id
    ].copy()

    if product_reviews.empty:
        print("\nNo reviews found for this product!")
        return

    # Predict sentiment
    review_vectors = vectorizer.transform(
        product_reviews["review_text"]
    )

    product_reviews["predicted_sentiment"] = model.predict(
        review_vectors
    )

    # Calculate average rating
    average_rating = product_reviews["rating"].mean()

    # Calculate sentiment percentages
    positive = (
        product_reviews["predicted_sentiment"] == "Positive"
    ).mean() * 100

    negative = (
        product_reviews["predicted_sentiment"] == "Negative"
    ).mean() * 100

    neutral = (
        product_reviews["predicted_sentiment"] == "Neutral"
    ).mean() * 100

    # Reliability score out of 100
    rating_score = (average_rating / 5) * 100

    reliability_score = (
        0.6 * rating_score +
        0.4 * positive
    )

    print("\n========== PRODUCT REVIEW ANALYSIS ==========")

    print("Product ID:", product_id)

    print("Total Reviews:", len(product_reviews))

    print("Average Rating:", round(average_rating, 2), "/ 5")

    print("Positive Reviews:", round(positive, 2), "%")

    print("Negative Reviews:", round(negative, 2), "%")

    print("Neutral Reviews:", round(neutral, 2), "%")

    print(
        "Reliability Score:",
        round(reliability_score, 2),
        "/ 100"
    )

    print("\nCommon Complaint Keywords:")

    negative_reviews = product_reviews[
        product_reviews["predicted_sentiment"] == "Negative"
    ]

    complaint_words = [
        "battery",
        "camera",
        "display",
        "performance",
        "quality",
        "price",
        "sound",
        "charging",
        "heating",
        "durability"
    ]

    found_complaints = []

    for word in complaint_words:

        count = negative_reviews["review_text"].str.contains(
            word,
            case=False,
            regex=False
        ).sum()

        if count > 0:
            found_complaints.append((word, count))

    if found_complaints:

        for word, count in sorted(
            found_complaints,
            key=lambda item: item[1],
            reverse=True
        ):
            print(word, ":", count)

    else:
        print("No common complaint keywords detected.")

    return reliability_score


# 15. Run the program
if __name__ == "__main__":

    product_id = input(
        "\nEnter Product ID (example P001): "
    ).strip()

    calculate_reliability(product_id)
