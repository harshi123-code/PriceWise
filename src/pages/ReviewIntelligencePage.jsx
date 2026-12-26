import { MessageSquareText } from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import FeaturePanel from "../components/FeaturePanel";
import LoadingSpinner from "../components/LoadingSpinner";
import MetricTile from "../components/MetricTile";
import ProductSelect from "../components/ProductSelect";
import { analyzeReviews, getApiError } from "../services/api";
import useProductCatalog from "../hooks/useProductCatalog";
import { formatNumber } from "../utils/format";

const sentimentColors = { Positive: "#16a880", Neutral: "#91a0b7", Negative: "#f06464" };

export default function ReviewIntelligencePage() {
  const { products, loading: productsLoading, error: productsError } = useProductCatalog();
  const [productId, setProductId] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setAnalysis(null);
    try {
      const data = await analyzeReviews({ product_id: productId });
      if (data.error) throw new Error(data.error);
      setAnalysis(data);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }

  const sentimentData = analysis ? [
    { name: "Positive", value: analysis.positive_percentage },
    { name: "Neutral", value: analysis.neutral_percentage },
    { name: "Negative", value: analysis.negative_percentage },
  ] : [];
  const complaintData = analysis
    ? Object.entries(analysis.common_complaints || {}).map(([keyword, count]) => ({ keyword, count }))
    : [];
  const positiveFeatures = analysis
    ? Object.entries(analysis.positive_feature_mentions || {}).slice(0, 6)
    : [];
  const reliability = Math.min(100, Math.max(0, Number(analysis?.reliability_score || 0)));

  return (
    <FeaturePanel
      eyebrow="NLP · SENTIMENT ANALYSIS"
      title="Understand what customers say."
      description="Classify review sentiment, surface recurring complaint keywords and summarize the available product review sample."
      icon={MessageSquareText}
    >
      {productsError && <ErrorMessage message={productsError} />}
      <form className="feature-form" onSubmit={submit}>
        {productsLoading ? <LoadingSpinner label="Loading product catalog…" /> : (
          <ProductSelect products={products} value={productId} onChange={setProductId} />
        )}
        <button className="button button-primary" type="submit" disabled={loading || productsLoading || !products.length}>
          {loading ? "Analyzing reviews…" : "Analyze reviews"}
        </button>
      </form>
      {error && <ErrorMessage message={error} />}
      {loading && <LoadingSpinner label="Scoring review sentiment…" />}

      {analysis && (
        <section className="analysis-results" aria-live="polite">
          <div className="review-summary-grid">
            <MetricTile label="Average rating" value={`${Number(analysis.average_rating).toFixed(1)} / 5`} detail={`${formatNumber(analysis.total_reviews)} sample reviews`} />
            <MetricTile label="Positive reviews" value={`${Number(analysis.positive_percentage).toFixed(1)}%`} />
            <MetricTile label="Negative reviews" value={`${Number(analysis.negative_percentage).toFixed(1)}%`} />
            <MetricTile label="Neutral reviews" value={`${Number(analysis.neutral_percentage).toFixed(1)}%`} />
          </div>

          <div className="review-detail-grid">
            <section className="panel review-score-panel">
              <div className="panel-heading">
                <div><h2>Reliability indicator</h2><p>Composite score from rating and positive sentiment</p></div>
                <span className="score-value">{reliability.toFixed(0)}<small>/100</small></span>
              </div>
              <div className="reliability-track"><span style={{ width: `${reliability}%` }} /></div>
              <p className="experimental-note">Experimental indicator based only on this sample’s average rating and predicted positive-review percentage. It is not a verified product quality score.</p>
              <div className="chart-area chart-area-donut sentiment-donut">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={sentimentData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={3} stroke="none">
                      {sentimentData.map((item) => <Cell key={item.name} fill={sentimentColors[item.name]} />)}
                    </Pie>
                    <Tooltip formatter={(value) => [`${Number(value).toFixed(1)}%`, "Reviews"]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center"><strong>{formatNumber(analysis.total_reviews)}</strong><span>reviews</span></div>
              </div>
              <div className="sentiment-legend">
                {sentimentData.map((item) => (
                  <span key={item.name}><i style={{ background: sentimentColors[item.name] }} />{item.name}<strong>{Number(item.value).toFixed(0)}%</strong></span>
                ))}
              </div>
            </section>

            <section className="panel complaints-panel">
              <div className="panel-heading">
                <div><h2>Common complaint signals</h2><p>Keyword counts in reviews classified as negative</p></div>
              </div>
              {complaintData.length ? (
                <div className="chart-area chart-area-complaints">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={complaintData} layout="vertical" margin={{ top: 4, right: 14, bottom: 4, left: 12 }}>
                      <CartesianGrid stroke="#eef1f6" horizontal={false} />
                      <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: "#73809a", fontSize: 11 }} allowDecimals={false} />
                      <YAxis type="category" dataKey="keyword" tickLine={false} axisLine={false} tick={{ fill: "#52617a", fontSize: 12 }} width={92} />
                      <Tooltip />
                      <Bar dataKey="count" name="Keyword mentions" fill="#3267e9" radius={[0, 5, 5, 0]} maxBarSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : <EmptyState title="No complaint keywords found" description="No configured complaint terms were found in negative sample reviews." />}
            </section>
          </div>
          <section className="panel positive-features-panel">
            <div className="panel-heading"><div><h2>Positive feature mentions</h2><p>Configured keyword counts within reviews classified as positive</p></div></div>
            {positiveFeatures.length ? <div className="positive-feature-list">{positiveFeatures.map(([feature, count]) => <span key={feature}><strong>{feature}</strong><small>{count} mentions</small></span>)}</div> : <EmptyState title="No positive feature mentions found" description="No configured feature terms appeared in positive sample reviews." />}
          </section>
        </section>
      )}
    </FeaturePanel>
  );
}
