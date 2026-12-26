import { Bell, CalendarDays, LogOut, Menu, Search, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getHealth } from "../services/api";

const pageNames = {
  "/": "Dashboard",
  "/comparison": "Product Comparison",
  "/prediction": "Price Prediction",
  "/alternatives": "Alternative Finder",
  "/reviews": "Review Intelligence",
  "/basket": "Smart Basket",
  "/location-pricing": "Location-Based Pricing",
  "/about": "About Project",
  "/settings": "Settings",
};
const currentDate = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
}).format(new Date());

export default function Navbar({ onMenuClick }) {
  const [query, setQuery] = useState("");
  const [showNotice, setShowNotice] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);
  const [displayName] = useState(() => localStorage.getItem("pricewise.displayName") || "");
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    getHealth()
      .then(() => setApiConnected(true))
      .catch(() => setApiConnected(false));
  }, []);

  function searchProducts(event) {
    event.preventDefault();
    navigate(`/comparison${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ""}`);
  }

  function logOut() {
    localStorage.removeItem("pricewise.demoSession");
    navigate("/login", { replace: true });
  }

  return (
    <header className="topbar">
      <div className="topbar-main">
        <button className="mobile-menu" onClick={onMenuClick} aria-label="Open navigation">
          <Menu size={21} />
        </button>
        <div className="topbar-title">
          <span>Workspace</span>
          <strong>{pageNames[pathname] || "PriceWise"}</strong>
        </div>
        <form className="global-search" onSubmit={searchProducts} role="search">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products or brands…"
            aria-label="Search products or brands"
          />
          <kbd>Enter</kbd>
        </form>
        <div className="topbar-actions">
          <span className={`api-status ${apiConnected ? "api-status-online" : ""}`} role="status">
            <i />{apiConnected ? "API connected" : "API offline"}
          </span>
          <div className="notice-wrap">
            <button
              className={`icon-button ${showNotice ? "icon-button-active" : ""}`}
              onClick={() => setShowNotice((show) => !show)}
              aria-label="Dataset notice"
              aria-expanded={showNotice}
            >
              <Bell size={18} />
            </button>
            {showNotice && (
              <div className="notice-popover" role="status">
                <strong>Dataset notice</strong>
                <p>All prices and availability shown are synthetic sample records, not live retailer data.</p>
              </div>
            )}
          </div>
          <div className="topbar-date"><CalendarDays size={16} /><span>{currentDate}</span></div>
          <div className="profile-chip">
            <span className="profile-avatar"><UserRound size={17} /></span>
            <span className="profile-copy"><strong>{displayName || "PriceWise Workspace"}</strong><small>Project demo</small></span>
            <button className="profile-logout" type="button" onClick={logOut} aria-label="Log out" title="Log out"><LogOut size={16} /></button>
          </div>
        </div>
      </div>
      <div className="mobile-page-title">{pageNames[pathname] || "PriceWise"}</div>
    </header>
  );
}
