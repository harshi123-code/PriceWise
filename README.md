<<<<<<< HEAD
# PriceWise AI

PriceWise AI is a React dashboard backed by FastAPI and the project's existing machine-learning models and CSV datasets. Dataset prices, reviews, and availability are synthetic samples for demonstration; they are not live retailer data.

## Run locally on Windows

Open two terminals from the project root.

### Backend

```powershell
.\.venv\Scripts\Activate.ps1
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

If the virtual environment has not been created, create it and install the Python dependencies first:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). In development, Vite proxies `/api` requests to `http://127.0.0.1:8000`. Set `VITE_API_BASE_URL` in the frontend environment to override the API base URL.

## API

FastAPI documentation is available at `http://127.0.0.1:8000/docs`.

- `GET /health`
- `GET /dashboard/summary`
- `GET /products`
- `GET /products/{product_id}/comparison`
- `POST /predict-price`
- `POST /alternatives`
- `POST /analyze-reviews`
- `POST /optimize-basket`
- `POST /final-price`

## Catalog visuals

The CSV contains synthetic `Sample Model` names and no real SKU identifiers or product-image URLs. To avoid showing the same unrelated photo on products with different brands and models, each catalog ID gets its own locally generated, product-type illustration. These are sample visuals, not exact manufacturer product photos or live retailer images.

## Retained Amazon Berkeley Objects sample

The project retains a 26-listing sample of real product metadata in `dataset/abo_products_sample.csv` and locally stored 256px catalog images in `frontend/public/abo-images/`. This sample is not currently displayed by the app or included in price comparisons. ABO does not include prices or live inventory.

The source is [Amazon Berkeley Objects](https://amazon-berkeley-objects.s3.amazonaws.com/index.html), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Product data and images are credited to Amazon.com. Dataset creators: Matthieu Guillaumin, Thomas Dideriksen, Kenan Deng, Himanshu Arora, Arnab Dhua, Xi (Brian) Zhang, Tomas Yago-Vicente, Jasmine Collins, Shubham Goel, and Jitendra Malik. This project selected 26 listings and downloaded downscaled 256px images.

To reproduce the sample from the official 83 MB metadata archive, run:

```powershell
python .\scripts\import_abo_sample.py
```

The importer fetches only the metadata archive and the 26 selected product thumbnails, not the multi-gigabyte full image archive. An existing archive can be supplied with `--archive <path>`.

## Shopify product catalogue

The project can import NVIDIA's [Shopify Product Catalogue 8K](https://huggingface.co/datasets/nvidia/Shopify-product-catalogue-8k), licensed under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0). Run this from the project root to download all 8,000 listings and their images:

```powershell
python .\download_shopify.py
```

The script writes product metadata to `dataset/products.csv` and local images to `dataset/shopify_images/`. The source has no prices or live retailer offers. To preserve the existing price-comparison and ML features, the original synthetic catalog is saved as `dataset/synthetic_products.csv` and remains the catalog used by those features. If `products.csv` already contains a different catalog, the script preserves it as `dataset/target_products_backup.csv` before replacing it. For a smaller import, use `python .\download_shopify.py --limit 100`.
=======
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
>>>>>>> 13ce975323277440e56a704d48e8ed7ae41ee79f
