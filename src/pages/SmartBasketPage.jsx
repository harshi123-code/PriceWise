import { Minus, ShoppingBasket, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import FeaturePanel from "../components/FeaturePanel";
import LoadingSpinner from "../components/LoadingSpinner";
import { getApiError, optimizeBasket } from "../services/api";
import useProductCatalog from "../hooks/useProductCatalog";
import { formatINR } from "../utils/format";

export default function SmartBasketPage() {
  const { products, loading: productsLoading, error: productsError } = useProductCatalog();
  const [search, setSearch] = useState("");
  const [basketIds, setBasketIds] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) =>
      !basketIds.includes(product.product_id) &&
      (!query || `${product.product_id} ${product.product_name} ${product.brand}`.toLowerCase().includes(query)),
    ).slice(0, 8);
  }, [products, search, basketIds]);
  const selectedProducts = basketIds
    .map((productId) => products.find((product) => product.product_id === productId))
    .filter(Boolean);

  function addProduct(productId) {
    setBasketIds((ids) => ids.includes(productId) ? ids : [...ids, productId]);
    setResult(null);
    setError("");
  }

  function removeProduct(productId) {
    setBasketIds((ids) => ids.filter((id) => id !== productId));
    setResult(null);
  }

  async function submitOptimization() {
    if (!basketIds.length) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await optimizeBasket({ product_ids: basketIds });
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }

  const productById = new Map(products.map((product) => [product.product_id, product]));

  return (
    <FeaturePanel
      eyebrow="COMBINATORIAL COST OPTIMIZATION"
      title="Optimize the whole basket."
      description="Choose products and let the existing optimizer evaluate available store combinations using item prices and delivery charges."
      icon={ShoppingBasket}
    >
      {productsError && <ErrorMessage message={productsError} />}
      <div className="basket-layout">
        <section className="basket-builder">
          <div className="panel-heading">
            <div><h2>Build your basket</h2><p>Add products from the project catalog</p></div>
            <span className="basket-count">{basketIds.length} selected</span>
          </div>
          <label className="form-field basket-search">
            <span>Search products</span>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, brand, or product ID" />
          </label>

          <div className="basket-product-list">
            {productsLoading ? <LoadingSpinner label="Loading product catalog…" /> : filteredProducts.map((product) => (
              <div className="basket-product-row" key={product.product_id}>
                <span className="product-mini-icon"><ShoppingBasket size={17} /></span>
                <span className="basket-product-copy">
                  <strong>{product.product_name}</strong>
                  <small>{product.brand} · {product.product_id}</small>
                </span>
                <span className="basket-base-price">{formatINR(product.base_price_inr)}</span>
                <button className="button button-outline button-small" onClick={() => addProduct(product.product_id)} type="button">
                  Add
                </button>
              </div>
            ))}
            {!productsLoading && !filteredProducts.length && (
              <p className="muted-copy basket-empty-search">No products match this search, or all matches are already in your basket.</p>
            )}
          </div>
        </section>

        <aside className="basket-summary">
          <div className="basket-summary-head">
            <div className="basket-summary-icon"><ShoppingBasket size={19} /></div>
            <div><h2>Selected products</h2><p>Items included in optimization</p></div>
          </div>
          {selectedProducts.length ? (
            <div className="selected-product-list">
              {selectedProducts.map((product) => (
                <div className="selected-product-row" key={product.product_id}>
                  <span><strong>{product.product_name}</strong><small>{product.product_id} · {formatINR(product.base_price_inr)}</small></span>
                  <button className="remove-button" type="button" onClick={() => removeProduct(product.product_id)} aria-label={`Remove ${product.product_name}`}>
                    <Minus size={16} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Your basket is empty" description="Add one or more products to calculate the lowest combination." />
          )}
          <button className="button button-primary basket-optimize" onClick={submitOptimization} type="button" disabled={loading || !basketIds.length}>
            <Sparkles size={16} /> {loading ? "Optimizing…" : "Optimize basket"}
          </button>
        </aside>
      </div>

      {error && <ErrorMessage message={error} />}
      {loading && <LoadingSpinner label="Evaluating available store combinations…" />}
      {result && (
        <section className="panel basket-result" aria-live="polite">
          <div className="basket-result-heading">
            <div>
              <span className="result-kicker">RECOMMENDED SHOPPING COMBINATION</span>
              <h2>{formatINR(result.total_basket_cost)}</h2>
              <p>Optimized total across {result.selected_products?.length || 0} selected products</p>
            </div>
            <span className="best-combination-tag"><Sparkles size={15} /> Lowest available combination</span>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Product</th><th>Recommended store</th><th>Price</th><th>Discount</th><th>Delivery</th><th>Final line total</th></tr></thead>
              <tbody>
                {(result.selected_products || []).map((item) => (
                  <tr key={item.product_id}>
                    <td>{productById.get(item.product_id)?.product_name || item.product_id}</td>
                    <td>{item.store_name}</td>
                    <td>{formatINR(item.product_price)}</td>
                    <td>{item.discount_percent ? `${Number(item.discount_percent).toFixed(0)}% · −${formatINR(item.discount_amount)}` : "—"}</td>
                    <td>{formatINR(item.delivery_charge)}</td>
                    <td className="best-price-text">{formatINR(item.final_price)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><th colSpan="5">Total basket cost</th><th>{formatINR(result.total_basket_cost)}</th></tr></tfoot>
            </table>
          </div>
          <p className="chart-disclaimer">The optimizer uses the backend’s existing availability and price rules. Dataset offers are synthetic and not live.</p>
        </section>
      )}
    </FeaturePanel>
  );
}
