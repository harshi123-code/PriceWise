import os

import pandas as pd


BASE_DIR = os.path.dirname(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
)
DATASET_DIR = os.path.join(BASE_DIR, "dataset")
DATA_NOTICE = (
    "Dataset values are synthetic sample data for demonstration; "
    "they are not live retailer prices or inventory."
)

products = pd.read_csv(os.path.join(DATASET_DIR, "real_products.csv"))
store_prices = pd.read_csv(os.path.join(DATASET_DIR, "store_prices.csv"))
historical_prices = pd.read_csv(
    os.path.join(DATASET_DIR, "clean_historical_prices.csv")
)

products["product_id"] = products["product_id"].astype(str)
store_prices["product_id"] = store_prices["product_id"].astype(str)
historical_prices["product_id"] = historical_prices["product_id"].astype(str)
store_prices["price_inr"] = pd.to_numeric(
    store_prices["price_inr"], errors="coerce"
)
store_prices["delivery_charge_inr"] = pd.to_numeric(
    store_prices["delivery_charge_inr"], errors="coerce"
).fillna(0)
store_prices["discount_percent"] = pd.to_numeric(
    store_prices["discount_percent"], errors="coerce"
).fillna(0)
store_prices["availability"] = (
    store_prices["availability"].fillna("").astype(str).str.strip().str.lower()
)
historical_prices["date"] = pd.to_datetime(
    historical_prices["date"], errors="coerce"
)
historical_prices["price_inr"] = pd.to_numeric(
    historical_prices["price_inr"], errors="coerce"
)
reviews_path = os.path.join(DATASET_DIR, "reviews.csv")
reviews = pd.read_csv(reviews_path) if os.path.exists(reviews_path) else pd.DataFrame()
if not reviews.empty and {"product_id", "rating"}.issubset(reviews.columns):
    reviews["product_id"] = reviews["product_id"].astype(str)
    reviews["rating"] = pd.to_numeric(reviews["rating"], errors="coerce")


def get_products():
    ratings = (
        reviews.dropna(subset=["rating"]).groupby("product_id")["rating"].mean()
        if not reviews.empty and "rating" in reviews
        else pd.Series(dtype=float)
    )
    product_offers = store_prices.groupby("product_id").agg(
        max_discount_percent=("discount_percent", "max")
    )
    result = []
    for row in products.to_dict("records"):
        result.append({
            "product_id": str(row["product_id"]),
            "product_name": str(row.get("product_name") or ""),
            "brand": str(row.get("brand") or ""),
            "category": str(row.get("category") or ""),
            "model_variant": str(row.get("model_variant") or ""),
            "condition": str(row.get("condition") or ""),
            "image_url": str(row.get("image_url") or "").strip(),
            "base_price_inr": float(row["base_price_inr"]),
            "average_rating": round(float(ratings.get(str(row["product_id"]), 0)), 2)
            if str(row["product_id"]) in ratings.index else None,
            "max_discount_percent": round(float(product_offers.loc[str(row["product_id"]), "max_discount_percent"]), 2)
            if str(row["product_id"]) in product_offers.index else 0,
        })
    return result


def get_product_image_url(product_id):
    product_matches = products[products["product_id"] == str(product_id)]
    if product_matches.empty:
        return None
    return str(product_matches.iloc[0].get("image_url") or "").strip() or None


def get_product_comparison(product_id):
    product_matches = products[products["product_id"] == str(product_id)]
    if product_matches.empty:
        return None

    product = product_matches.iloc[0]
    offers = store_prices[store_prices["product_id"] == str(product_id)].copy()
    offers = offers.dropna(subset=["price_inr"])
    offers["discount_inr"] = (
        offers["price_inr"] * offers["discount_percent"] / 100
    )
    offers["final_price_inr"] = (
        offers["price_inr"]
        - offers["discount_inr"]
        + offers["delivery_charge_inr"]
    )
    offers = offers.sort_values("final_price_inr")
    history = (
        historical_prices[
            historical_prices["product_id"] == str(product_id)
        ]
        .dropna(subset=["date", "price_inr"])
        .sort_values("date")
        .tail(120)
    )

    return {
        "product": {
            "product_id": str(product["product_id"]),
            "product_name": str(product["product_name"]),
            "brand": str(product["brand"]),
            "category": str(product["category"]),
            "model_variant": str(product.get("model_variant") or ""),
            "condition": str(product.get("condition") or ""),
            "image_url": str(product.get("image_url") or "").strip(),
            "base_price_inr": float(product["base_price_inr"]),
        },
        "offers": [
            {
                "store_name": str(row["store_name"]),
                "product_price_inr": float(row["price_inr"]),
                "delivery_charge_inr": float(row["delivery_charge_inr"]),
                "discount_percent": float(row["discount_percent"]),
                "final_price_inr": round(float(row["final_price_inr"]), 2),
                "availability": str(row["availability"]),
                "checked_date": str(row.get("checked_date") or ""),
            }
            for row in offers.to_dict("records")
        ],
        "historical_prices": [
            {
                "date": row["date"].strftime("%Y-%m-%d"),
                "store_name": str(row["store_name"]),
                "price_inr": round(float(row["price_inr"]), 2),
            }
            for row in history.to_dict("records")
        ],
        "data_notice": DATA_NOTICE,
    }


def get_dashboard_summary():
    product_ids = set(products["product_id"].astype(str))
    catalog_store_prices = store_prices[
        store_prices["product_id"].isin(product_ids)
    ]
    catalog_history = historical_prices[
        historical_prices["product_id"].isin(product_ids)
    ]
    product_count = int(products["product_id"].nunique())
    store_count = int(catalog_store_prices["store_name"].nunique())
    offer_count = int(len(catalog_store_prices))

    spread_by_product = catalog_store_prices.dropna(subset=["price_inr"]).groupby("product_id")["price_inr"].agg(
        lambda values: values.max() - values.min()
    )
    average_spread = (
        float(spread_by_product.mean()) if not spread_by_product.empty else 0
    )

    category_distribution = (
        products.groupby("category", dropna=False)["product_id"]
        .nunique()
        .sort_values(ascending=False)
    )
    categories = [
        {"category": str(category or "Uncategorized"), "count": int(count)}
        for category, count in category_distribution.items()
    ]

    store_averages = (
        catalog_store_prices.dropna(subset=["price_inr"])
        .groupby("store_name")
        .agg(average_price=("price_inr", "mean"), min_price=("price_inr", "min"), max_price=("price_inr", "max"), offers=("product_id", "count"))
        .sort_values("average_price")
    )
    store_comparison = [
        {
            "store_name": str(store),
            "average_price_inr": round(float(row["average_price"]), 2),
            "min_price_inr": round(float(row["min_price"]), 2),
            "max_price_inr": round(float(row["max_price"]), 2),
            "offer_count": int(row["offers"]),
        }
        for store, row in store_averages.iterrows()
    ]

    trend = (
        catalog_history.dropna(subset=["date", "price_inr"])
        .groupby("date")["price_inr"]
        .mean()
        .sort_index()
        .tail(30)
    )
    historical_trend = [
        {
            "date": date.strftime("%Y-%m-%d"),
            "average_price_inr": round(float(price), 2),
        }
        for date, price in trend.items()
    ]

    available_offers = catalog_store_prices[
        catalog_store_prices["availability"].isin(
            ["in stock", "available", "yes"]
        )
    ].dropna(subset=["price_inr"]).copy()
    available_offers["final_price_inr"] = available_offers["price_inr"] * (1 - available_offers["discount_percent"] / 100) + available_offers["delivery_charge_inr"]
    product_by_id = products.set_index("product_id")
    observed_spreads = []
    for product_id, offers in available_offers.groupby("product_id"):
        if len(offers) < 2:
            continue
        low = offers.loc[offers["final_price_inr"].idxmin()]
        high = offers.loc[offers["final_price_inr"].idxmax()]
        product = product_by_id.loc[product_id]
        observed_spreads.append({
            "product_id": str(product_id),
            "product_name": str(product["product_name"]),
            "brand": str(product["brand"]),
            "category": str(product["category"]),
            "lowest_listed_price_inr": round(float(low["final_price_inr"]), 2),
            "lowest_listed_store": str(low["store_name"]),
            "highest_listed_price_inr": round(float(high["final_price_inr"]), 2),
            "observed_price_spread_inr": round(
                float(high["final_price_inr"] - low["final_price_inr"]), 2
            ),
        })
    observed_spreads.sort(
        key=lambda item: item["observed_price_spread_inr"], reverse=True
    )

    history_insights = []
    for product_id, rows in catalog_history.dropna(subset=["date", "price_inr"]).groupby("product_id"):
        daily = rows.groupby("date")["price_inr"].mean().sort_index()
        if len(daily) < 2:
            continue
        first, latest = float(daily.iloc[0]), float(daily.iloc[-1])
        change = latest - first
        pct = (change / first * 100) if first else 0
        product = product_by_id.loc[product_id]
        history_insights.append({
            "product_id": str(product_id), "product_name": str(product["product_name"]),
            "brand": str(product["brand"]), "first_price_inr": round(first, 2),
            "latest_price_inr": round(latest, 2), "change_inr": round(change, 2),
            "change_percent": round(pct, 2), "direction": "up" if change > 0 else "down" if change < 0 else "flat",
        })
    rising = sorted((item for item in history_insights if item["direction"] == "up"), key=lambda item: item["change_percent"], reverse=True)
    falling = sorted((item for item in history_insights if item["direction"] == "down"), key=lambda item: item["change_percent"])
    comparable_count = int(available_offers.groupby("product_id").size().ge(2).sum())

    return {
        "metrics": {
            "product_count": product_count,
            "platform_count": store_count,
            "price_comparison_count": offer_count,
            "average_price_spread_inr": round(average_spread, 2),
            "comparable_product_count": comparable_count,
        },
        "category_distribution": categories,
        "store_price_comparison": store_comparison,
        "historical_price_trend": historical_trend,
        "largest_observed_price_spreads": observed_spreads[:5],
        "top_savings_opportunities": observed_spreads[:5],
        "rising_price_products": rising[:5],
        "falling_price_products": falling[:5],
        "data_notice": DATA_NOTICE,
    }
