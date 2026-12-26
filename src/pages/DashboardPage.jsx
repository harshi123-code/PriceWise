import { ArrowRight, BarChart3, Boxes, GitCompareArrows, Search, Store, TrendingDown, TrendingUp, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Link, useNavigate } from "react-router-dom";
import ChartCard from "../components/ChartCard";
import DashboardCard from "../components/DashboardCard";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import { getDashboardSummary } from "../services/api";
import { formatDate, formatINR, formatNumber } from "../utils/format";

const chartColors = ["#3267e9", "#0ea5e9", "#8b5cf6", "#14b8a6", "#f59e0b", "#f97316"];

function readRecentComparisons() {
  try {
    const saved = JSON.parse(localStorage.getItem("pricewise.recentComparisons") || "[]");
    return Array.isArray(saved) ? saved.slice(0, 4) : [];
  } catch { return []; }
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [recent] = useState(readRecentComparisons);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try { setSummary(await getDashboardSummary()); }
    catch (requestError) { setError(requestError.message || "Unable to load dashboard data."); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    let active = true;
    getDashboardSummary().then((data) => { if (active) setSummary(data); })
      .catch((requestError) => { if (active) setError(requestError.message || "Unable to load dashboard data."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    navigate(`/comparison${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ""}`);
  }

  return (
    <div className="page-stack dashboard-page">
      <section className="dashboard-welcome">
        <div className="dashboard-welcome-copy">
          <span className="welcome-kicker"><Sparkles size={14} /> PRICEWISE AI · SHOPPING INTELLIGENCE</span>
          <h1>Intelligent Shopping<br /><span>Starts Here.</span></h1>
          <p>Compare prices, explore historical movement and find better value across the products you care about.</p>
          <form className="dashboard-search" onSubmit={submitSearch}>
            <Search size={19} aria-hidden="true" />
            <input aria-label="Search products, brands, or categories" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products, brands or categories..." />
            <button type="submit">Search <ArrowRight size={15} /></button>
          </form>
          <Link className="welcome-secondary-link" to="/comparison">Explore price comparison <ArrowRight size={15} /></Link>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="welcome-orbit orbit-one" /><div className="welcome-orbit orbit-two" />
          <div className="welcome-chart-icon"><BarChart3 size={62} strokeWidth={1.35} /></div>
          <span className="welcome-float-card float-platform"><Store size={15} /> Multi-store view</span>
          <span className="welcome-float-card float-insight"><GitCompareArrows size={15} /> Price intelligence</span>
        </div>
        <span className="welcome-sample-tag"><i /> Synthetic sample data</span>
      </section>

      {loading && <LoadingSpinner label="Loading dataset insights..." />}
      {error && <ErrorMessage message={error} onRetry={loadDashboard} />}

      {!loading && summary && <>
        <section className="dashboard-section-heading">
          <div><span className="section-kicker">OVERVIEW</span><h2>Price intelligence at a glance</h2></div>
          <span className="dashboard-period">Dataset snapshot · synthetic sample records</span>
        </section>
        <section className="metric-grid" aria-label="Dataset summary">
          <DashboardCard icon={Store} label="Shopping platforms" value={formatNumber(summary.metrics.platform_count)} detail="Stores represented in offers" />
          <DashboardCard icon={GitCompareArrows} label="Comparable products" value={formatNumber(summary.metrics.comparable_product_count ?? summary.metrics.price_comparison_count)} detail="Two or more available offers" />
          <DashboardCard icon={BarChart3} label="Average price difference" value={formatINR(summary.metrics.average_price_spread_inr)} detail="Mean listed price spread per product" />
        </section>

        <section className="dashboard-section-heading dashboard-section-heading-spaced">
          <div><span className="section-kicker">MARKET VIEW</span><h2>Price analytics</h2></div>
          <span className="sample-inline-note">Charts use sample listings and recorded history</span>
        </section>
        <section className="dashboard-chart-grid dashboard-analytics-grid">
          <ChartCard title="Average listed price by platform" subtitle="Mean listed product price before delivery" className="chart-wide">
            {summary.store_price_comparison.length ? <div className="chart-area chart-area-bar"><ResponsiveContainer width="100%" height="100%"><BarChart data={summary.store_price_comparison} margin={{ top: 8, right: 12, bottom: 8, left: 4 }}><CartesianGrid stroke="#edf1f7" vertical={false} /><XAxis dataKey="store_name" tickLine={false} axisLine={false} tick={{ fill: "#73809a", fontSize: 11 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: "#73809a", fontSize: 11 }} tickFormatter={(value) => `₹${Math.round(value / 1000)}k`} /><Tooltip formatter={(value) => [formatINR(value), "Average listed price"]} /><Bar dataKey="average_price_inr" fill="#3267e9" radius={[6, 6, 0, 0]} maxBarSize={54} /></BarChart></ResponsiveContainer></div> : <EmptyState title="No price listings" description="There are no store price rows to chart." />}
          </ChartCard>
          <ChartCard title="Historical price movement" subtitle="Daily mean across available historical records">
            {summary.historical_price_trend.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><LineChart data={summary.historical_price_trend} margin={{ top: 8, right: 12, bottom: 4, left: 4 }}><CartesianGrid stroke="#edf1f7" vertical={false} /><XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: "#73809a", fontSize: 10 }} tickFormatter={(value) => formatDate(value, { day: "numeric", month: "short" })} minTickGap={28} /><YAxis tickLine={false} axisLine={false} tick={{ fill: "#73809a", fontSize: 10 }} tickFormatter={(value) => `₹${Math.round(value / 1000)}k`} /><Tooltip labelFormatter={(value) => formatDate(value)} formatter={(value) => [formatINR(value), "Mean historical price"]} /><Line type="monotone" dataKey="average_price_inr" stroke="#3267e9" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: "#3267e9" }} /></LineChart></ResponsiveContainer></div> : <EmptyState title="No historical prices" description="Historical price records are not available." />}
          </ChartCard>
          <ChartCard title="Category distribution" subtitle="Products represented in each category">
            {summary.category_distribution.length ? <div className="category-chart-wrap"><div className="chart-area chart-area-donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={summary.category_distribution} dataKey="count" nameKey="category" innerRadius={62} outerRadius={92} paddingAngle={3} stroke="none">{summary.category_distribution.map((entry, index) => <Cell key={entry.category} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip formatter={(value, name) => [value, name]} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{formatNumber(summary.metrics.product_count)}</strong><span>products</span></div></div><div className="legend-list">{summary.category_distribution.map((entry, index) => <div className="legend-row" key={entry.category}><span className="legend-color" style={{ backgroundColor: chartColors[index % chartColors.length] }} /><span>{entry.category}</span><strong>{entry.count}</strong></div>)}</div></div> : <EmptyState title="No categories" description="Category data is not available." />}
          </ChartCard>
          <ChartCard title="Price range by platform" subtitle="Lowest and highest listed product prices per store">
            {summary.store_price_comparison.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={summary.store_price_comparison} margin={{ top: 8, right: 12, bottom: 8, left: 4 }}><CartesianGrid stroke="#edf1f7" vertical={false} /><XAxis dataKey="store_name" tickLine={false} axisLine={false} tick={{ fill: "#73809a", fontSize: 10 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: "#73809a", fontSize: 10 }} tickFormatter={(value) => `₹${Math.round(value / 1000)}k`} /><Tooltip formatter={(value, name) => [formatINR(value), name === "min_price_inr" ? "Lowest listed" : "Highest listed"]} /><Bar dataKey="min_price_inr" name="Lowest listed" fill="#24a985" radius={[4, 4, 0, 0]} /><Bar dataKey="max_price_inr" name="Highest listed" fill="#88a9fa" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div> : <EmptyState title="No price ranges" description="Store listing data is not available." />}
          </ChartCard>
        </section>

        <section className="insights-panel panel">
          <div className="panel-heading"><div><span className="section-kicker">DATA DERIVED · NOT MODEL FORECASTS</span><h2>AI Shopping Insights</h2><p>Patterns calculated from the available historical prices and store offers.</p></div><Sparkles size={19} className="heading-icon" /></div>
          <div className="insights-grid">
            <InsightList title="Potential savings opportunities" description="Lowest versus highest available final offer" items={summary.top_savings_opportunities} kind="savings" empty="No products have multiple available offers yet." />
            <InsightList title="Prices trending upward" description="First to latest daily average in history" items={summary.rising_price_products} kind="up" empty="No rising price movements in the available history." />
            <InsightList title="Prices trending downward" description="First to latest daily average in history" items={summary.falling_price_products} kind="down" empty="No falling price movements in the available history." />
          </div>
        </section>

        <section className="dashboard-lower-grid">
          <div className="panel data-panel"><div className="panel-heading"><div><h2>Largest observed price spreads</h2><p>Available final prices after listed discounts and delivery</p></div><Link to="/comparison" className="text-link">Compare products <ArrowRight size={15} /></Link></div>
            {summary.top_savings_opportunities?.length ? <div className="spread-list">{summary.top_savings_opportunities.slice(0, 5).map((deal, index) => <div className="spread-row" key={deal.product_id}><span className="spread-rank">{String(index + 1).padStart(2, "0")}</span><div className="spread-product"><strong>{deal.product_name}</strong><span>{deal.brand} · {deal.category}</span></div><div className="spread-store"><span>Lowest final offer</span><strong>{deal.lowest_listed_store} · {formatINR(deal.lowest_listed_price_inr)}</strong></div><div className="spread-value"><span>Observed difference</span><strong>{formatINR(deal.observed_price_spread_inr)}</strong></div></div>)}</div> : <EmptyState title="No price spreads yet" description="Multiple available store listings are needed to calculate a spread." />}
          </div>
          <div className="panel data-panel recent-panel"><div className="panel-heading"><div><h2>Recently analysed</h2><p>Products compared on this browser</p></div><GitCompareArrows size={18} className="heading-icon" /></div>
            {recent.length ? <div className="recent-list">{recent.map((item) => <Link to={`/comparison?search=${encodeURIComponent(item.product_id)}`} className="recent-row" key={`${item.product_id}-${item.compared_at}`}><span className="recent-product-icon"><Boxes size={16} /></span><span className="recent-product-copy"><strong>{item.product_name || item.product_id}</strong><small>{item.brand ? `${item.brand} · ` : ""}{formatDate(item.compared_at)}</small></span><ArrowRight size={15} /></Link>)}</div> : <EmptyState title="Nothing compared yet" description="Open Product Comparison and select a product to get started." />}
          </div>
        </section>
        <p className="dataset-disclaimer">{summary.data_notice}</p>
      </>}
    </div>
  );
}

function InsightList({ title, description, items, kind, empty }) {
  const Icon = kind === "up" ? TrendingUp : kind === "down" ? TrendingDown : GitCompareArrows;
  return <div className="insight-list"><div className="insight-list-heading"><span className={`insight-icon insight-${kind}`}><Icon size={16} /></span><div><h3>{title}</h3><p>{description}</p></div></div>{items?.length ? <div className="insight-items">{items.slice(0, 3).map((item) => <Link className="insight-item" to={`/comparison?search=${encodeURIComponent(item.product_id)}`} key={item.product_id}><span><strong>{item.product_name}</strong><small>{kind === "savings" ? `Lowest at ${item.lowest_listed_store}` : `${item.change_percent > 0 ? "+" : ""}${item.change_percent.toFixed(1)}% across recorded history`}</small></span><b>{kind === "savings" ? formatINR(item.observed_price_spread_inr) : formatINR(Math.abs(item.change_inr))}</b></Link>)}</div> : <p className="insight-empty">{empty}</p>}</div>;
}
