import { ChartNoAxesCombined, TrendingDown, TrendingUp } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ErrorMessage from "../components/ErrorMessage";
import FeaturePanel from "../components/FeaturePanel";
import LoadingSpinner from "../components/LoadingSpinner";
import MetricTile from "../components/MetricTile";
import ProductSelect from "../components/ProductSelect";
import { getApiError, getProductComparison, predictPrice } from "../services/api";
import useProductCatalog from "../hooks/useProductCatalog";
import { formatDate, formatINR } from "../utils/format";

const today = new Date().toISOString().slice(0, 10);

export default function PricePredictionPage() {
  const { products, loading: productsLoading, error: productsError } = useProductCatalog();
  const [productId, setProductId] = useState("");
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [previousPrice, setPreviousPrice] = useState("");
  const [date, setDate] = useState(today);
  const [prediction, setPrediction] = useState(null);
  const [predictionError, setPredictionError] = useState("");
  const [loading, setLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const detailRequestId = useRef(0);

  async function handleProductChange(nextProductId) {
    const requestId = ++detailRequestId.current;
    setProductId(nextProductId);
    setDetails(null);
    setPrediction(null);
    setDetailsError("");
    setPredictionError("");
    setStoreName("");
    setPreviousPrice("");
    if (!nextProductId) {
      setDetailsLoading(false);
      return;
    }
    setDetailsLoading(true);
    try {
      const data = await getProductComparison(nextProductId);
      if (requestId !== detailRequestId.current) return;
      setDetails(data);
      const firstOffer = data.offers?.[0];
      setStoreName(firstOffer?.store_name || "");
      setPreviousPrice(firstOffer?.product_price_inr?.toString() || "");
    } catch (error) {
      if (requestId === detailRequestId.current) setDetailsError(getApiError(error));
    } finally {
      if (requestId === detailRequestId.current) setDetailsLoading(false);
    }
  }

  const storeHistory = useMemo(
    () => (details?.historical_prices || [])
      .filter((record) => record.store_name === storeName)
      .map((record) => ({ ...record, display_date: record.date })),
    [details, storeName],
  );
  const trend = prediction
    ? Number(prediction.predicted_price) - Number(prediction.previous_price)
    : 0;
  const trendPercent = prediction && prediction.previous_price
    ? (trend / Number(prediction.previous_price)) * 100
    : 0;

  async function submitPrediction(event) {
    event.preventDefault();
    setLoading(true);
    setPredictionError("");
    setPrediction(null);
    try {
      const data = await predictPrice({
        product_id: productId,
        store_name: storeName,
        previous_price: Number(previousPrice),
        date,
      });
      if (data.error) throw new Error(data.error);
      setPrediction({ ...data, previous_price: Number(previousPrice), date });
    } catch (error) {
      setPredictionError(getApiError(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <FeaturePanel
      eyebrow="MACHINE LEARNING"
      title="Intelligent price prediction"
      description="Estimate a future product price with the saved Random Forest model and inspect the historical sample trend."
      icon={ChartNoAxesCombined}
    >
      {productsError && <ErrorMessage message={productsError} />}
      {detailsError && <ErrorMessage message={detailsError} />}
      {predictionError && <ErrorMessage message={predictionError} />}
      {productsLoading ? <LoadingSpinner label="Loading product catalog…" /> : (
        <form className="feature-form prediction-form" onSubmit={submitPrediction}>
          <ProductSelect products={products} value={productId} onChange={handleProductChange} />
          <label className="form-field">
            <span>Shopping platform</span>
            <select value={storeName} onChange={(event) => setStoreName(event.target.value)} required>
              <option value="">Choose a platform…</option>
              {(details?.offers || []).map((offer) => (
                <option key={offer.store_name} value={offer.store_name}>{offer.store_name}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>Previous price (INR)</span>
            <input type="number" min="0.01" step="0.01" value={previousPrice} onChange={(event) => setPreviousPrice(event.target.value)} required />
          </label>
          <label className="form-field">
            <span>Prediction date</span>
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
          </label>
          <button className="button button-primary prediction-submit" type="submit" disabled={loading || detailsLoading || !storeName}>
            {loading ? "Predicting…" : "Predict price"}
          </button>
        </form>
      )}

      {detailsLoading && <LoadingSpinner label="Loading product price history…" />}
      {prediction && (
        <section className="prediction-result" aria-live="polite">
          <div className="result-heading">
            <div>
              <span className="result-kicker">MODEL OUTPUT · {prediction.product_id} · {prediction.store_name}</span>
              <h3>{formatINR(prediction.predicted_price)}</h3>
              <p>Predicted price for {formatDate(prediction.date)}</p>
            </div>
            <span className={`trend-indicator ${trend <= 0 ? "trend-down" : "trend-up"}`}>
              {trend <= 0 ? <TrendingDown size={17} /> : <TrendingUp size={17} />}
              {trend > 0 ? "+" : ""}{trendPercent.toFixed(1)}% vs previous price
            </span>
          </div>
          <div className="prediction-detail-grid">
            <MetricTile label="Previous price" value={formatINR(prediction.previous_price)} />
            <MetricTile label="Predicted price" value={formatINR(prediction.predicted_price)} accent />
            <MetricTile label="Difference" value={`${trend > 0 ? "+" : ""}${formatINR(trend)}`} detail="Prediction minus previous price" />
          </div>
        </section>
      )}

      <section className="panel history-panel">
        <div className="panel-heading">
          <div>
            <h2>Historical price trend</h2>
            <p>{storeName ? `${storeName} · ` : ""}observed dataset records for {productId || "selected product"}</p>
          </div>
          <span className="small-sample-tag">Sample history</span>
        </div>
        {storeHistory.length ? (
          <div className="chart-area chart-area-history">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={storeHistory} margin={{ top: 10, right: 12, bottom: 5, left: 3 }}>
                <CartesianGrid stroke="#eef1f6" vertical={false} />
                <XAxis dataKey="display_date" tickLine={false} axisLine={false} tick={{ fill: "#73809a", fontSize: 11 }} tickFormatter={(value) => formatDate(value, { month: "short", day: "numeric" })} minTickGap={32} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "#73809a", fontSize: 11 }} tickFormatter={(value) => `₹${Math.round(value / 1000)}k`} />
                <Tooltip labelFormatter={(value) => formatDate(value)} formatter={(value) => [formatINR(value), "Observed price"]} />
                <Line type="monotone" dataKey="price_inr" stroke="#3267e9" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="muted-copy history-empty">No historical prices for this product and platform are available in the dataset.</p>
        )}
        <p className="chart-disclaimer">Model output is an estimate based on the provided inputs and the saved model; it is not a guaranteed market price.</p>
      </section>
    </FeaturePanel>
  );
}
