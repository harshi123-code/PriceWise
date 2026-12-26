import os
import joblib
import pandas as pd

BASE_DIR = os.path.dirname(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
)

MODEL_PATH = os.path.join(
    BASE_DIR, "saved_models", "random_forest.pkl"
)


def predict_price(product_id, store_name, previous_price, date):
    saved_data = joblib.load(MODEL_PATH)

    model = saved_data["model"]
    feature_columns = saved_data["feature_columns"]

    date = pd.to_datetime(date)

    input_data = pd.DataFrame([{
        "previous_price": previous_price,
        "day": date.day,
        "month": date.month,
        "year": date.year,
        "day_of_week": date.day_of_week,
        "product_id": str(product_id),
        "store_name": str(store_name)
    }])

    input_data = pd.get_dummies(
        input_data,
        columns=["product_id", "store_name"]
    )

    input_data = input_data.reindex(
        columns=feature_columns,
        fill_value=0
    )

    prediction = model.predict(input_data)[0]

    return round(float(prediction), 2)
