import { Info } from "lucide-react";
import PageHeading from "./PageHeading";

export default function FeaturePanel({ eyebrow, title, description, icon: Icon, children }) {
  return (
    <div className="page-stack">
      <PageHeading eyebrow={eyebrow} title={title} description={description} />
      <section className="feature-workspace">
        <div className="feature-workspace-heading">
          {Icon && <span className="feature-workspace-icon"><Icon size={20} /></span>}
          <div>
            <h2>Run analysis</h2>
            <p>Choose an item from the project dataset and submit to the connected API.</p>
          </div>
        </div>
        <div className="feature-data-note" role="note">
          <Info size={15} />
          <span>This feature uses synthetic project samples; prices and review insights are not live retailer data.</span>
        </div>
        {children}
      </section>
    </div>
  );
}
