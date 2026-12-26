import { BadgeCheck } from "lucide-react";
import { formatINR } from "../utils/format";

export default function ComparisonTable({ offers, highlightLowest = true, showProduct = false }) {
  if (!offers?.length) {
    return <p className="muted-copy">No store offers are listed for this product.</p>;
  }

  const lowestByProduct = new Map();
  for (const offer of offers) {
    const key = showProduct ? offer.product_id : "single";
    const current = lowestByProduct.get(key);
    if (current === undefined || offer.final_price_inr < current) {
      lowestByProduct.set(key, offer.final_price_inr);
    }
  }
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            {showProduct && <th>Product</th>}
            <th>Shopping platform</th>
            <th>Listed price</th>
            <th>Discount</th>
            <th>Delivery</th>
            <th>Estimated total</th>
            <th>Availability</th>
          </tr>
        </thead>
        <tbody>
          {offers.map((offer) => {
            const productKey = showProduct ? offer.product_id : "single";
            const isLowest = highlightLowest && offer.final_price_inr === lowestByProduct.get(productKey);
            return (
              <tr key={`${offer.store_name}-${offer.final_price_inr}`}>
                {showProduct && <td>{offer.product_name}<small className="table-subline">{offer.product_id}</small></td>}
                <td className="store-cell">
                  {offer.store_name}
                  {isLowest && <span className="best-price-badge"><BadgeCheck size={13} /> Lowest listed</span>}
                </td>
                <td>{formatINR(offer.product_price_inr)}</td>
                <td>{Number(offer.discount_percent || 0)}%</td>
                <td>{formatINR(offer.delivery_charge_inr)}</td>
                <td className={isLowest ? "best-price-text" : "total-cell"}>
                  {formatINR(offer.final_price_inr)}
                </td>
                <td><span className={`availability availability-${offer.availability.toLowerCase().replace(/\s+/g, "-")}`}>{offer.availability}</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
