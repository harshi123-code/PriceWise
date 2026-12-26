import { PackageSearch } from "lucide-react";

export default function EmptyState({ title, description }) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon"><PackageSearch size={22} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
