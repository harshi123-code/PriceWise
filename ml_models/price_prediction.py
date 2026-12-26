
import pandas as pd
import numpy as np
import joblib
import os

from sklearn.linear_model import LinearRegression
from sklearn.ensemble import (
    RandomForestRegressor,
    GradientBoostingRegressor
)
from sklearn.tree import DecisionTreeRegressor

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

# 1. Load historical dataset
data = pd.read_csv("dataset/clean_historical_prices.csv")

# 2. Convert date column
data["date"] = pd.to_datetime(
    data["date"], errors="coerce"
)

# 3. Remove invalid records
data = data.dropna(
    subset=["date", "price_inr", "product_id", "store_name"]
).copy()

# 4. Sort records by date
data = data.sort_values("date").copy()

# 5. Create previous price feature
data["previous_price"] = data.groupby(
    ["product_id", "store_name"]
)["price_inr"].shift(1)

# 6. Remove records without previous price
data = data.dropna(
    subset=["previous_price"]
).copy()

# 7. Create date features
data["day"] = data["date"].dt.day
data["month"] = data["date"].dt.month
data["year"] = data["date"].dt.year
data["day_of_week"] = data["date"].dt.day_of_week

# 8. Remove unnecessary text column
data = data.drop(
    columns=["data_source"],
    errors="ignore"
)

# 9. Encode categorical columns
data = pd.get_dummies(
    data,
    columns=["product_id", "store_name"],
    dtype=int
)

# 10. Separate features and target
X = data.drop(
    columns=["price_inr", "date"]
)

y = data["price_inr"]

# 11. Check dataset size
if len(data) < 10:
    raise ValueError(
        "Not enough historical records to train models."
    )

# 12. Chronological train-test split
split_index = int(len(data) * 0.8)

X_train = X.iloc[:split_index]
X_test = X.iloc[split_index:]

y_train = y.iloc[:split_index]
y_test = y.iloc[split_index:]

# 13. Define four ML models
models = {

    "Linear Regression": LinearRegression(),

    "Random Forest": RandomForestRegressor(
        n_estimators=100,
        random_state=42,
        n_jobs=-1
    ),

    "Decision Tree": DecisionTreeRegressor(
        max_depth=10,
        random_state=42
    ),

    "Gradient Boosting": GradientBoostingRegressor(
        n_estimators=100,
        learning_rate=0.1,
        max_depth=3,
        random_state=42
    )
}

# 14. Create model folder
os.makedirs("saved_models", exist_ok=True)

# Store model performance
results = []

# 15. Train and evaluate all models
for name, model in models.items():

    print("\nTraining:", name)

    # Train model
    model.fit(X_train, y_train)

    # Predict prices
    predictions = model.predict(X_test)

    # Calculate evaluation metrics
    mae = mean_absolute_error(
        y_test, predictions
    )

    rmse = np.sqrt(
        mean_squared_error(y_test, predictions)
    )

    r2 = r2_score(
        y_test, predictions
    )

    # Display results
    print("\nModel:", name)
    print("MAE:", round(mae, 2))
    print("RMSE:", round(rmse, 2))
    print("R2 Score:", round(r2, 4))

    results.append({
        "Model": name,
        "MAE": mae,
        "RMSE": rmse,
        "R2 Score": r2
    })

    # Save trained model and feature columns
    filename = name.lower().replace(" ", "_")

    joblib.dump(
        {
            "model": model,
            "feature_columns": X.columns.tolist()
        },
        f"saved_models/{filename}.pkl"
    )

    print("Model saved successfully!")

# 16. Display model comparison
results_df = pd.DataFrame(results)

results_df = results_df.sort_values(
    by="MAE"
)

print("\n========== MODEL COMPARISON ==========")
print(results_df.to_string(index=False))

# 17. Identify model with lowest MAE
best_model = results_df.iloc[0]

print("\nBest Model based on MAE:")
print(best_model["Model"])
print("MAE:", round(best_model["MAE"], 2))

print("\nPRICE PREDICTION TRAINING COMPLETED!")
