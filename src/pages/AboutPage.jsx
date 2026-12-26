import { Activity, BrainCircuit, Database, GitCompareArrows, MessageSquareText, ShieldCheck, ShoppingBasket, Sparkles, Truck } from "lucide-react";
import PageHeading from "../components/PageHeading";

const methods = [
  { icon: GitCompareArrows, title: "Price comparison", detail: "Compare available store offers, listed discounts and delivery charges for products in the catalog." },
  { icon: Activity, title: "Price prediction", detail: "A saved Random Forest regressor estimates a future price from the selected product, store, previous price and date." },
  { icon: BrainCircuit, title: "Product alternatives", detail: "TF-IDF product text vectors and cosine similarity rank same-category options under the requested budget." },
  { icon: MessageSquareText, title: "Review intelligence", detail: "A saved Logistic Regression text classifier labels review sentiment, while keyword counts summarize common complaint topics." },
  { icon: ShoppingBasket, title: "Basket optimization", detail: "The service evaluates available product and store combinations to find the lowest estimated basket total." },
  { icon: Truck, title: "Location pricing", detail: "Delivery rules and listed offers are combined to estimate store-wise final prices for a PIN code." },
];

const objectives = [
  "Reduce the effort of checking product prices across multiple stores.",
  "Present historical price context and model-based price estimates in one place.",
  "Use product text and review data to support alternative discovery and sentiment analysis.",
  "Compare basket and delivery costs with clear, itemized totals.",
];

export default function AboutPage() {
  return (
    <div className="page-stack about-page">
      <PageHeading eyebrow="PROJECT OVERVIEW" title="PriceWise AI" description="Intelligent Product Price Comparison and Prediction System" />
      <section className="about-hero panel">
        <span className="about-hero-icon"><Sparkles size={23} /></span>
        <div><span className="section-kicker">PROJECT PURPOSE</span><h2>Make shopping decisions easier to understand.</h2><p>Online shoppers often spend time checking multiple shopping platforms to identify better prices. PriceWise AI brings comparison, price history, machine learning and product recommendations into a single decision-support workspace.</p></div>
      </section>
      <div className="about-two-column">
        <section className="panel about-content-panel"><div className="panel-heading"><div><h2>Problem and proposed solution</h2><p>A single workflow for exploring product value</p></div></div><p className="about-body-copy">Prices, discounts and delivery costs can vary between stores, making a quick comparison difficult. This project combines a product catalog and offer data with a set of focused analysis tools. Users can compare offers, inspect recorded price movement, request a trained model prediction, explore similar products, analyze review sentiment, optimize a basket and estimate delivery-inclusive totals.</p></section>
        <section className="panel about-content-panel"><div className="panel-heading"><div><h2>Project objectives</h2><p>What the system is designed to demonstrate</p></div></div><ul className="objective-list">{objectives.map((objective) => <li key={objective}><span><ShieldCheck size={15} /></span>{objective}</li>)}</ul></section>
      </div>
      <section className="about-architecture panel"><div className="panel-heading"><div><span className="section-kicker">SYSTEM ARCHITECTURE</span><h2>From product data to shopping insight</h2><p>Existing application layers and API flow</p></div></div><div className="architecture-flow"><div><Database size={20} /><strong>CSV datasets</strong><small>Products · offers · history · reviews · delivery rules</small></div><span className="architecture-arrow">→</span><div><BrainCircuit size={20} /><strong>FastAPI services</strong><small>Catalog · ML models · recommendations · pricing</small></div><span className="architecture-arrow">→</span><div><Sparkles size={20} /><strong>React workspace</strong><small>Comparison · analytics · predictions · insights</small></div></div></section>
      <section className="method-grid about-method-grid">{methods.map(({ icon: Icon, title, detail }, index) => <article className="method-card" key={title}><span className="method-icon"><Icon size={20} /></span><span className="method-step">0{index + 1}</span><h2>{title}</h2><p>{detail}</p></article>)}</section>
      <div className="about-two-column">
        <section className="panel about-content-panel"><div className="panel-heading"><div><h2>Technologies</h2><p>Tools used by the current project</p></div></div><div className="stack-tags">{["React", "Vite", "JavaScript", "Axios", "Recharts", "FastAPI", "Python", "Pandas", "NumPy", "scikit-learn"].map((item) => <span key={item}>{item}</span>)}</div></section>
        <section className="panel about-content-panel"><div className="panel-heading"><div><h2>Benefits and next steps</h2><p>Decision support today, room to grow</p></div></div><p className="about-body-copy">The application demonstrates how data analysis and trained models can support clearer shopping comparisons. Future work could connect verified live retailer feeds, add formal model evaluation reports, expand image galleries from validated product records and improve delivery estimates with more precise location data.</p></section>
      </div>
      <div className="about-callout"><span><ShieldCheck size={21} /></span><div><strong>Transparent sample data</strong><p>Offer prices, historical records, delivery values and review text in this project are synthetic samples for demonstration. They are not live retailer prices, inventory, shipping quotes or customer feedback. Model outputs are estimates, not guaranteed prices.</p></div></div>
    </div>
  );
}
