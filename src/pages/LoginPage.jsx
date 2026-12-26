import { Activity, ArrowRight, BarChart3, CircleHelp, GitCompareArrows, MessageSquareText, ScanSearch, ShoppingBasket, Sparkles, TrendingUp } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const featureHighlights = [
  { number: "01", title: "Intelligent Price Comparison", description: "Compare product offers across shopping platforms.", icon: GitCompareArrows },
  { number: "02", title: "Predictive Price Intelligence", description: "Explore price history and machine-learning forecasts.", icon: TrendingUp },
  { number: "03", title: "AI-Powered Recommendations", description: "Discover alternatives and make informed decisions.", icon: Sparkles },
];

const entryChoices = [
  { id: "compare", label: "Compare", detail: "Discover better product prices", icon: GitCompareArrows, path: "/comparison" },
  { id: "predict", label: "Predict", detail: "Explore ML price forecasts", icon: TrendingUp, path: "/prediction" },
  { id: "discover", label: "Discover", detail: "Find intelligent alternatives", icon: Sparkles, path: "/alternatives" },
];

const capabilities = [
  { title: "Cross-platform comparison", description: "Read offers, discounts and delivery side by side.", icon: GitCompareArrows },
  { title: "ML price prediction", description: "Explore model estimates with historical context.", icon: TrendingUp },
  { title: "Similar products", description: "Find alternatives ranked by product text similarity.", icon: ScanSearch },
  { title: "Review intelligence", description: "Summarize sentiment and recurring review topics.", icon: MessageSquareText },
  { title: "Smart basket", description: "Compare estimated costs across store combinations.", icon: ShoppingBasket },
];

export default function LoginPage() {
  const [displayName, setDisplayName] = useState(() => localStorage.getItem("pricewise.displayName") || "");
  const [entryIntent, setEntryIntent] = useState("compare");
  const location = useLocation();
  const navigate = useNavigate();

  function enterWorkspace(event) {
    event.preventDefault();
    const name = displayName.trim();
    if (name) localStorage.setItem("pricewise.displayName", name);
    else localStorage.removeItem("pricewise.displayName");
    localStorage.setItem("pricewise.demoSession", "active");
    localStorage.setItem("pricewise.entryIntent", entryIntent);
    const requested = location.state?.from;
    const selectedPath = entryChoices.find((choice) => choice.id === entryIntent)?.path || "/comparison";
    const destination = requested?.pathname && requested.pathname !== "/"
      ? `${requested.pathname}${requested.search || ""}`
      : selectedPath;
    navigate(destination, { replace: true });
  }

  return (
    <div className="pricelens-page">
      <main className="pricelens-entry">
        <section className="pricelens-brand-panel" aria-label="PriceWise product introduction">
          <div className="pricelens-grid-texture" aria-hidden="true" />
          <header className="pricelens-brandbar">
            <span className="pricelens-logo" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none"><circle cx="15.5" cy="15.5" r="11.5" stroke="currentColor" strokeWidth="1.65"/><path d="m8.5 19.5 4.1-4.2 3 2.2 6.3-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><circle cx="22" cy="10.5" r="1.5" fill="currentColor"/><path d="m24 24 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </span>
            <span className="pricelens-wordmark">PriceWise</span>
            <span className="pricelens-byline">COMMERCE INTELLIGENCE</span>
          </header>

          <div className="pricelens-brand-content">
            <span className="pricelens-category"><i /> INTELLIGENT COMMERCE ANALYTICS</span>
            <h1>Every price tells a story.<br /><span>Let AI reveal the value.</span></h1>
            <p className="pricelens-tagline">See beyond the price. Discover the value.</p>
            <p className="pricelens-description">An intelligent shopping analytics platform that transforms product prices, market trends and customer insights into smarter purchasing decisions.</p>

            <div className="pricelens-feature-list">
              {featureHighlights.map(({ number, title, description, icon: Icon }) => (
                <article className="pricelens-feature" key={number}>
                  <span className="pricelens-feature-icon"><Icon size={17} strokeWidth={1.7} /></span>
                  <span className="pricelens-feature-number">{number}</span>
                  <div><h2>{title}</h2><p>{description}</p></div>
                </article>
              ))}
            </div>
          </div>

          <div className="pricelens-signal-art" aria-hidden="true">
            <div className="lens-ring ring-outer" /><div className="lens-ring ring-middle" /><div className="lens-ring ring-inner" />
            <div className="lens-center"><Activity size={31} strokeWidth={1.25} /></div>
            <span className="lens-point point-a" /><span className="lens-point point-b" /><span className="lens-point point-c" />
            <div className="lens-chart"><span /><span /><span /><span /><span /><svg viewBox="0 0 120 45"><path d="M2 36 25 28 44 32 62 14 82 21 105 6 118 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
            <span className="lens-readout readout-a"><i /> PRICE SIGNAL</span><span className="lens-readout readout-b">TREND / VALUE</span>
          </div>

          <footer className="pricelens-brand-footer"><span>BUILT WITH MACHINE LEARNING.</span><span>DESIGNED FOR SMARTER DECISIONS.</span></footer>
        </section>

        <section className="pricelens-workspace-panel" aria-label="Enter the PriceWise demo workspace">
          <div className="pricelens-workspace-top"><span><span className="workspace-status-dot" /> PRIVATE PROJECT WORKSPACE</span><a href="#demo-access-note" aria-label="About demo workspace access"><CircleHelp size={17} /></a></div>
          <div className="pricelens-workspace-content">
            <span className="workspace-overline">PRICEWISE PROJECT DEMO</span>
            <h2>Welcome to a<br />smarter way to shop.</h2>
            <p className="workspace-intro">Explore the intelligence behind better purchasing decisions.</p>
            <p className="workspace-promise">Compare smarter. Predict trends. Discover better value.</p>

            <form className="pricelens-entry-form" onSubmit={enterWorkspace}>
              <label className="workspace-option-label">Choose where to begin</label>
              <div className="workspace-options" role="group" aria-label="Choose a starting feature">
                {entryChoices.map(({ id, label, detail, icon: Icon }) => (
                  <button className={`workspace-option${entryIntent === id ? " workspace-option-selected" : ""}`} type="button" key={id} aria-pressed={entryIntent === id} onClick={() => setEntryIntent(id)}>
                    <span className="workspace-option-icon"><Icon size={16} /></span><strong>{label}</strong><small>{detail}</small>
                  </button>
                ))}
              </div>
              <label className="workspace-name-label" htmlFor="pricelens-display-name">Display name <span>optional</span></label>
              <div className="workspace-name-input"><span>{displayName.trim() ? displayName.trim().slice(0, 1).toUpperCase() : "P"}</span><input id="pricelens-display-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="How should we address you?" autoComplete="nickname" maxLength={40} /></div>
              <button className="pricelens-enter-button" type="submit">Enter PriceWise <ArrowRight size={17} /></button>
            </form>

            <div className="pricelens-demo-note" id="demo-access-note"><span><BarChart3 size={15} /></span><p><strong>Demo workspace</strong><br />No account or password is required. Entry state is stored in this browser only.</p></div>
          </div>
          <footer className="pricelens-workspace-footer"><span>PriceWise · Project demo</span><span>Sample data · Not live prices</span></footer>
        </section>
      </main>

      <section className="pricelens-capabilities" aria-labelledby="capabilities-heading">
        <div className="capabilities-heading"><span>THE PLATFORM</span><h2 id="capabilities-heading">Intelligence behind every purchasing decision.</h2></div>
        <div className="capabilities-list">
          {capabilities.map(({ title, description, icon: Icon }, index) => <article className="capability-item" key={title}><span className="capability-index">0{index + 1}</span><span className="capability-icon"><Icon size={17} /></span><div><h3>{title}</h3><p>{description}</p></div></article>)}
        </div>
      </section>
    </div>
  );
}
