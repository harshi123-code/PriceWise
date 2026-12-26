
from functools import lru_cache
from urllib.parse import urlparse

import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

app = FastAPI(
    title="PriceWise AI API",
    description="AI-Based Product Price Comparison and Prediction System",
    version="1.0.0"
)

# Allow React frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Welcome to PriceWise AI Backend!",
        "status": "Running successfully"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }

from pydantic import BaseModel
from backend.services.price_service import predict_price


class PriceRequest(BaseModel):
    product_id: str
    store_name: str
    previous_price: float
    date: str


@app.post("/predict-price")
def predict_product_price(request: PriceRequest):

    result = predict_price(
        request.product_id,
        request.store_name,
        request.previous_price,
        request.date
    )

    return {
        "product_id": request.product_id,
        "store_name": request.store_name,
        "predicted_price": result
    }

from backend.services.alternative_service import find_alternatives


class AlternativeRequest(BaseModel):
    product_id: str
    budget: float


@app.post("/alternatives")
def get_alternatives(request: AlternativeRequest):

    result = find_alternatives(
        request.product_id,
        request.budget
    )

    return {
        "product_id": request.product_id,
        "budget": request.budget,
        "alternatives": result
    }
from backend.services.review_service import analyze_reviews
class ReviewRequest(BaseModel):
    product_id: str


@app.post("/analyze-reviews")
def get_review_analysis(request: ReviewRequest):

    result = analyze_reviews(request.product_id)

    return result
from backend.services.basket_service import optimize_basket
class BasketRequest(BaseModel):
    product_ids: list[str]


@app.post("/optimize-basket")
def get_optimized_basket(request: BasketRequest):

    if not request.product_ids:
        return {"error": "Please select at least one product"}

    result = optimize_basket(request.product_ids)

    return result
from backend.services.location_service import calculate_final_price
from backend.services.catalog_service import (
    DATA_NOTICE,
    get_dashboard_summary,
    get_product_comparison,
    get_product_image_url,
    get_products,
)


@app.get("/dashboard/summary")
def dashboard_summary():
    return get_dashboard_summary()


@app.get("/products")
def list_products():
    return {
        "products": get_products(),
        "data_notice": DATA_NOTICE,
    }


@lru_cache(maxsize=96)
def fetch_catalog_image(product_id: str):
    image_url = get_product_image_url(product_id)
    if not image_url:
        raise HTTPException(status_code=404, detail="No image is listed for this product")
    parsed = urlparse(image_url)
    if parsed.scheme != "https" or not parsed.hostname:
        raise HTTPException(status_code=502, detail="Product image source is not a secure URL")
    try:
        response = requests.get(
            image_url,
            headers={"User-Agent": "PriceWiseAI/1.0 product-image-proxy", "Referer": f"{parsed.scheme}://{parsed.netloc}/"},
            timeout=(4, 8),
            stream=True,
        )
        response.raise_for_status()
        media_type = response.headers.get("Content-Type", "").split(";", 1)[0].lower()
        if not media_type.startswith("image/"):
            raise HTTPException(status_code=502, detail="Product image source returned a non-image response")
        chunks = []
        total_bytes = 0
        for chunk in response.iter_content(chunk_size=65536):
            total_bytes += len(chunk)
            if total_bytes > 12 * 1024 * 1024:
                raise HTTPException(status_code=502, detail="Product image is too large to serve")
            chunks.append(chunk)
        if not total_bytes:
            raise HTTPException(status_code=502, detail="Product image source returned an empty image")
        return b"".join(chunks), media_type
    except requests.RequestException as error:
        raise HTTPException(status_code=502, detail="Product image could not be retrieved from its catalog source") from error
    finally:
        if "response" in locals():
            response.close()


@app.get("/products/{product_id}/image")
def product_image(product_id: str):
    content, media_type = fetch_catalog_image(str(product_id))
    return Response(
        content=content,
        media_type=media_type,
        headers={"Cache-Control": "public, max-age=86400"},
    )


@app.get("/products/{product_id}/comparison")
def product_comparison(product_id: str):
    result = get_product_comparison(product_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return result
class LocationRequest(BaseModel):
    product_id: str
    pincode: str


@app.post("/final-price")
def get_location_price(request: LocationRequest):

    if len(request.pincode) != 6 or not request.pincode.isdigit():
        return {"error": "Enter a valid 6-digit PIN code"}

    result = calculate_final_price(
        request.product_id,
        request.pincode
    )

    return result
