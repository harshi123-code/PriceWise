import {
  Activity,
  ChartNoAxesCombined,
  CircleHelp,
  GitCompareArrows,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquareText,
  Settings,
  ShoppingBasket,
  Sparkles,
  X,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/comparison", label: "Product Comparison", icon: GitCompareArrows },
];

const featureLinks = [
  { to: "/prediction", label: "Price Prediction", icon: ChartNoAxesCombined },
  { to: "/alternatives", label: "Alternative Finder", icon: Sparkles },
  { to: "/reviews", label: "Review Intelligence", icon: MessageSquareText },
  { to: "/basket", label: "Smart Basket", icon: ShoppingBasket },
  { to: "/location-pricing", label: "Location Pricing", icon: MapPin },
];

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate();

  function leaveDemo() {
    localStorage.removeItem("pricewise.demoSession");
    navigate("/login", { replace: true });
    onClose();
  }

  return (
    <>
      {open && <button className="sidebar-backdrop" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark"><Activity size={21} strokeWidth={2.2} /></span>
          <span className="brand-name">PriceWise</span>
          <button className="sidebar-close" onClick={onClose} aria-label="Close navigation">
            <X size={19} />
          </button>
        </div>

        <p className="nav-caption">WORKSPACE</p>
        <nav className="side-nav" aria-label="Main navigation">
          {links.map((link) => (
            <NavItem key={link.to} {...link} onNavigate={onClose} />
          ))}
          <p className="nav-caption nav-caption-features">AI TOOLS</p>
          {featureLinks.map((link) => (
            <NavItem key={link.to} {...link} onNavigate={onClose} />
          ))}
        </nav>

        <div className="sidebar-bottom">
          <NavItem to="/about" label="About Project" icon={CircleHelp} onNavigate={onClose} />
          <NavItem to="/settings" label="Settings" icon={Settings} onNavigate={onClose} />
          <button className="nav-link signout-link" type="button" onClick={leaveDemo}><LogOut size={18} strokeWidth={1.8} aria-hidden="true" /><span>Log out</span></button>
          <div className="sidebar-footnote">
            <span className="footnote-indicator" />
            <span>Sample dataset · Not live pricing</span>
          </div>
        </div>
      </aside>
    </>
  );
}

function NavItem({ to, label, icon: Icon, end, onNavigate }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) => `nav-link${isActive ? " nav-link-active" : ""}`}
    >
      <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
      <span>{label}</span>
    </NavLink>
  );
}
