import { Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import FeaturePanel from "../components/FeaturePanel";
import LoadingSpinner from "../components/LoadingSpinner";
import ProductArtwork from "../components/ProductArtwork";
import ProductSelect from "../components/ProductSelect";
import { findAlternatives, getApiError } from "../services/api";
import useProductCatalog from "../hooks/useProductCatalog";
import { formatINR } from "../utils/format";
import { getProductArtworkInfo } from "../utils/productArtwork";

export default function AlternativeFinderPage() {
  const { products, loading: productsLoading, error: productsError } = useProductCatalog();
  const [productId, setProductId] = useState("");
  const [budget, setBudget] = useState("");
  const [alternatives, setAlternatives] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const productById = useMemo(
    () => new Map(products.map((product) => [product.product_id, product])),
    [products],
  );

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setAlternatives(null);
    try {
      const response = await findAlternatives({
        product_id: productId,
        budget: Number(budget),
      });
      if (response.error) throw new Error(response.error);
      if (response.alternatives?.error) throw new Error(response.alternatives.error);
      setAlternatives(response.alternatives || []);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <FeaturePanel
      eyebrow="CONTENT-BASED RECOMMENDATION"
      title="Find a smarter alternative."
      description="Discover similar products in the same category, ranked by text similarity and filtered to your budget."
      icon={Sparkles}
    >
      {productsError && <ErrorMessage message={productsError} />}
      <form className="feature-form" onSubmit={submit}>
        {productsLoading ? <LoadingSpinner label="Loading product catalog…" /> : (
          <ProductSelect products={products} value={productId} onChange={setProductId} />
        )}
        <label className="form-field">
          <span>Maximum budget (INR)</span>
          <input type="number" min="0" step="0.01" value={budget} onChange={(event) => setBudget(event.target.value)} placeholder="Enter your budget" required />
        </label>
        <button className="button button-primary" type="submit" disabled={loading || productsLoading || !products.length}>
          {loading ? "Finding matches…" : "Find alternatives"}
        </button>
      </form>
      {error && <ErrorMessage message={error} />}
      {loading && <LoadingSpinner label="Finding similar products…" />}
      {alternatives && (
        <section className="recommendation-results" aria-live="polite">
          <div className="panel-heading">
            <div>
              <h2>{alternatives.length ? `${alternatives.length} similar options` : "No alternatives found"}</h2>
              <p>Within {formatINR(budget)} · ranked by content similarity</p>
            </div>
          </div>
          {alternatives.length ? (
            <div className="recommendation-grid">
              {alternatives.map((item) => {
                const product = productById.get(String(item.product_id));
                const category = product?.category || "";
                const { caption } = getProductArtworkInfo(category, item.product_name, item.product_id, item.brand);
                return (
                  <article className="recommendation-card" key={item.product_id}>
                    <div className="recommendation-artwork">
                      <ProductArtwork category={category} productName={item.product_name} productId={item.product_id} brand={item.brand} />
                      <span>{caption}</span>
                    </div>
                    <div className="recommendation-card-top">
                      <span className="similarity-tag">{(Number(item.similarity) * 100).toFixed(1)}% similar</span>
                    </div>
                    <span className="product-category">{product?.category || "Category unavailable"}</span>
                    <h3>{item.product_name}</h3>
                    <p className="muted-copy">{item.brand} · {item.product_id}</p>
                    <strong className="recommendation-price">{formatINR(item.price)}</strong>
                    <div className="similarity-meter"><span style={{ width: `${Math.min(100, Math.max(0, Number(item.similarity) * 100))}%` }} /></div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState title="No match within that budget" description="Try increasing your budget or selecting a different product." />
          )}
        </section>
      )}
    </FeaturePanel>
  );
}
