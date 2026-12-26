import { ArrowDownWideNarrow, GitCompareArrows, SlidersHorizontal } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ComparisonTable from "../components/ComparisonTable";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeading from "../components/PageHeading";
import ProductCard from "../components/ProductCard";
import ProductImage from "../components/ProductImage";
import { getApiError, getProductComparison } from "../services/api";
import useProductCatalog from "../hooks/useProductCatalog";
import { formatINR } from "../utils/format";

function saveRecent(productIds, products) {
  const timestamp = new Date().toISOString();
  try {
    const saved = JSON.parse(localStorage.getItem("pricewise.recentComparisons") || "[]");
    const existing = Array.isArray(saved) ? saved : [];
    const next = productIds.map((product_id) => {
      const product = products.find((item) => item.product_id === product_id);
      return { product_id, product_name: product?.product_name, brand: product?.brand, compared_at: timestamp };
    })
      .concat(existing.filter((item) => !productIds.includes(item.product_id)))
      .slice(0, 8);
    localStorage.setItem("pricewise.recentComparisons", JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export default function ProductComparisonPage() {
  const { products, loading: catalogLoading, error: catalogError, reload } = useProductCatalog();
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [sortOrder, setSortOrder] = useState("name");
  const [selectedIds, setSelectedIds] = useState([]);
  const [comparisons, setComparisons] = useState([]);
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [error, setError] = useState("");
  const [selectionMessage, setSelectionMessage] = useState("");
  const compareRequestId = useRef(0);

  const search = searchParams.get("search") || "";

  const categories = [...new Set(products.map((product) => product.category).filter(Boolean))].sort();
  const brands = [...new Set(products.map((product) => product.brand).filter(Boolean))].sort();
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matches = products.filter((product) => (
      (!query || `${product.product_id} ${product.product_name} ${product.brand} ${product.category}`.toLowerCase().includes(query)) &&
      (!category || product.category === category) &&
      (!brand || product.brand === brand)
    ));
    if (sortOrder === "price-low") return matches.sort((a, b) => a.base_price_inr - b.base_price_inr);
    if (sortOrder === "price-high") return matches.sort((a, b) => b.base_price_inr - a.base_price_inr);
    if (sortOrder === "rating") return matches.sort((a, b) => (b.average_rating || 0) - (a.average_rating || 0));
    if (sortOrder === "discount") return matches.sort((a, b) => (b.max_discount_percent || 0) - (a.max_discount_percent || 0));
    return matches.sort((a, b) => a.product_name.localeCompare(b.product_name));
  }, [products, search, category, brand, sortOrder]);

  function toggleProduct(product) {
    setSelectionMessage("");
    if (selectedIds.includes(product.product_id)) {
      setSelectedIds(selectedIds.filter((id) => id !== product.product_id));
    } else if (selectedIds.length >= 4) {
      setSelectionMessage("Compare up to four products at a time.");
    } else {
      setSelectedIds([...selectedIds, product.product_id]);
    }
  }

  async function loadComparison(ids) {
    const requestId = ++compareRequestId.current;
    setLoadingCompare(true);
    setError("");
    setComparisons([]);
    try {
      const results = await Promise.all(ids.map((id) => getProductComparison(id)));
      if (requestId !== compareRequestId.current) return;
      setComparisons(results);
      if (!saveRecent(ids, products)) {
        setSelectionMessage("Comparison completed, but browser storage is unavailable so recent items cannot be saved.");
      }
    } catch (requestError) {
      if (requestId === compareRequestId.current) setError(getApiError(requestError));
    } finally {
      if (requestId === compareRequestId.current) setLoadingCompare(false);
    }
  }

  const comparisonOffers = comparisons.flatMap((comparison) =>
    comparison.offers.map((offer) => ({
      ...offer,
      product_id: comparison.product.product_id,
      product_name: comparison.product.product_name,
    })),
  );
  function handleSearch(value) {
    if (value) setSearchParams({ search: value }, { replace: true });
    else setSearchParams({}, { replace: true });
  }

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="DATASET PRODUCT CATALOG"
        title="Compare products, clearly."
        description="Filter the catalog and compare listed store offers, delivery charges, discounts, and estimated totals."
        actions={<span className="catalog-count">{products.length} products</span>}
      />
      {catalogError && <ErrorMessage message={catalogError} onRetry={reload} />}

      <section className="catalog-toolbar panel">
        <label className="form-field catalog-search">
          <span>Search products</span>
          <input value={search} onChange={(event) => handleSearch(event.target.value)} placeholder="Product, ID, brand, or category" type="search" />
        </label>
        <label className="form-field">
          <span><SlidersHorizontal size={14} /> Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => <option value={item} key={item}>{item}</option>)}
          </select>
        </label>
        <label className="form-field">
          <span>Brand</span>
          <select value={brand} onChange={(event) => setBrand(event.target.value)}>
            <option value="">All brands</option>
            {brands.map((item) => <option value={item} key={item}>{item}</option>)}
          </select>
        </label>
        <label className="form-field">
          <span><ArrowDownWideNarrow size={14} /> Sort by</span>
          <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
            <option value="name">Name</option>
            <option value="price-low">Lowest base price</option>
            <option value="price-high">Highest base price</option>
            <option value="rating">Highest rating</option>
            <option value="discount">Highest listed discount</option>
          </select>
        </label>
      </section>

      <div className="catalog-subbar">
        <p>{filteredProducts.length} matching products <span>·</span> Select up to 4 to compare store offers</p>
        {selectedIds.length > 0 && (
          <button className="button button-primary" type="button" onClick={() => loadComparison(selectedIds)} disabled={loadingCompare}>
            <GitCompareArrows size={16} /> {loadingCompare ? "Loading offers…" : `Compare selected (${selectedIds.length})`}
          </button>
        )}
      </div>
      {selectionMessage && <p className="inline-notice" role="status">{selectionMessage}</p>}

      {catalogLoading ? <LoadingSpinner label="Loading product catalog…" /> : filteredProducts.length ? (
        <section className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.product_id}
              product={product}
              selected={selectedIds.includes(product.product_id)}
              onSelect={toggleProduct}
              onOpen={() => loadComparison([product.product_id])}
            />
          ))}
        </section>
      ) : <EmptyState title="No products match these filters" description="Try changing your search, category, or brand filters." />}

      {error && <ErrorMessage message={error} />}
      {loadingCompare && <LoadingSpinner label="Loading store offers…" />}
      {comparisons.length > 0 && (
        <section className="panel comparison-results" aria-live="polite">
          <div className="panel-heading comparison-result-heading">
            <div>
              <span className="result-kicker">PRICE COMPARISON</span>
              <h2>{comparisons.length === 1 ? comparisons[0].product.product_name : `${comparisons.length} products side by side`}</h2>
              <p>{comparisons.map((item) => `${item.product.brand} · ${item.product.category}`).join("  /  ")}</p>
            </div>
            <span className="small-sample-tag">Synthetic sample offers</span>
          </div>
          {comparisons.length === 1 && (
            <div className="comparison-product-summary">
              {comparisons[0].product.image_url && <ProductImage product={comparisons[0].product} compact />}
              <span className="comparison-product-copy"><strong>{comparisons[0].product.product_name}</strong><small>{comparisons[0].product.brand} · {comparisons[0].product.category} · {comparisons[0].product.product_id}</small></span>
              <span className="base-price-summary"><small>Dataset base price</small><strong>{formatINR(comparisons[0].product.base_price_inr)}</strong></span>
            </div>
          )}
          <ComparisonTable offers={comparisonOffers} showProduct={comparisons.length > 1} />
          <p className="chart-disclaimer">{comparisons[0].data_notice}</p>
        </section>
      )}
    </div>
  );
}
