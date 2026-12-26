import { MapPin, MapPinned } from "lucide-react";
import { useState } from "react";
import ComparisonTable from "../components/ComparisonTable";
import ErrorMessage from "../components/ErrorMessage";
import FeaturePanel from "../components/FeaturePanel";
import LoadingSpinner from "../components/LoadingSpinner";
import MetricTile from "../components/MetricTile";
import ProductSelect from "../components/ProductSelect";
import { calculateFinalPrice, getApiError } from "../services/api";
import useProductCatalog from "../hooks/useProductCatalog";
import { formatINR } from "../utils/format";

export default function LocationPricingPage() {
  const { products, loading: productsLoading, error: productsError } = useProductCatalog();
  const [productId, setProductId] = useState("");
  const [pincode, setPincode] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await calculateFinalPrice({ product_id: productId, pincode });
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }

  const offers = (result?.store_comparison || []).map((offer) => ({
    store_name: offer.store_name,
    product_price_inr: offer.product_price,
    delivery_charge_inr: offer.delivery_charge,
    discount_percent: offer.product_price
      ? (offer.discount / offer.product_price) * 100
      : 0,
    final_price_inr: offer.final_price,
    availability: "Serviceable",
  }));

  return (
    <FeaturePanel
      eyebrow="LOCATION-AWARE CHECKOUT ESTIMATE"
      title="Find the best final price for your area."
      description="Compare listed offers after the delivery rules for a supported six-digit PIN code are applied."
      icon={MapPinned}
    >
      {productsError && <ErrorMessage message={productsError} />}
      <form className="feature-form location-form" onSubmit={submit}>
        {productsLoading ? <LoadingSpinner label="Loading product catalog…" /> : (
          <ProductSelect products={products} value={productId} onChange={setProductId} />
        )}
        <label className="form-field">
          <span>Delivery PIN code</span>
          <div className="input-with-icon">
            <MapPin size={17} />
            <input
              type="text"
              inputMode="numeric"
              autoComplete="postal-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={pincode}
              onChange={(event) => setPincode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Enter 6-digit PIN"
              required
            />
          </div>
        </label>
        <button className="button button-primary" type="submit" disabled={loading || productsLoading || !products.length}>
          {loading ? "Calculating…" : "Calculate final price"}
        </button>
      </form>
      {error && <ErrorMessage message={error} />}
      {loading && <LoadingSpinner label="Applying location delivery rules…" />}

      {result && (
        <section className="location-result" aria-live="polite">
          <div className="location-result-summary">
            <div className="location-result-copy">
              <span className="result-kicker">BEST LISTED OPTION · PIN {result.pincode}</span>
              <h2>{result.best_store}</h2>
              <p>Lowest final payable estimate across serviceable sample offers</p>
            </div>
            <MetricTile label="Lowest final price" value={formatINR(result.lowest_final_price)} accent />
          </div>
          <section className="panel">
            <div className="panel-heading">
              <div><h2>Store-wise final price comparison</h2><p>Product price less listed discount, plus applicable delivery fee</p></div>
            </div>
            <ComparisonTable offers={offers} />
          </section>
        </section>
      )}
    </FeaturePanel>
  );
}
