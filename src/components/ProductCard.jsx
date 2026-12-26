import { ArrowUpRight, Star, Tag } from "lucide-react";
import ProductImage from "./ProductImage";
import { formatINR } from "../utils/format";

export default function ProductCard({ product, selected, onSelect, onOpen }) {
  return (
    <article className={`product-card${selected ? " product-card-selected" : ""}`}>
      <button
        className="product-select"
        type="button"
        aria-label={`${selected ? "Remove" : "Select"} ${product.product_name}`}
        aria-pressed={selected}
        onClick={() => onSelect(product)}
      >
        <span className={`checkbox-mark${selected ? " checkbox-checked" : ""}`}>
          {selected ? "✓" : ""}
        </span>
      </button>
      {product.image_url && <div className="product-photo-frame"><ProductImage product={product} /></div>}
      <div className="product-card-body">
        <div className="product-card-brand"><span>{product.brand}</span><span>{product.product_id}</span></div>
        <h3>{product.product_name}</h3>
        {(product.average_rating || product.max_discount_percent > 0) && <div className="product-signals">
          {product.average_rating ? <span><Star size={13} fill="currentColor" /> {Number(product.average_rating).toFixed(1)} <small>sample rating</small></span> : null}
          {product.max_discount_percent > 0 ? <span><Tag size={13} /> Up to {Number(product.max_discount_percent).toFixed(0)}% <small>listed discount</small></span> : null}
        </div>}
        <div className="product-card-bottom">
          <div>
            <small>Dataset base price</small>
            <strong>{formatINR(product.base_price_inr)}</strong>
          </div>
          {onOpen && (
            <button className="button button-quiet product-compare-button" onClick={() => onOpen(product)} aria-label={`Compare ${product.product_name}`}>
              Compare <ArrowUpRight size={15} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
