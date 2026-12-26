import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="panel not-found">
      <span className="not-found-code">404</span>
      <h1>Page not found</h1>
      <p>The requested PriceWise AI workspace page does not exist.</p>
      <Link to="/" className="button button-primary"><ArrowLeft size={16} /> Back to dashboard</Link>
    </div>
  );
}
