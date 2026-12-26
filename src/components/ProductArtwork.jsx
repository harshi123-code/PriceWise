import { getProductArtworkInfo } from "../utils/productArtwork";

export default function ProductArtwork({ category = "", productName = "", productId = "", brand = "", compact = false }) {
  const { image, fallback, altText } = getProductArtworkInfo(category, productName, productId, brand);

  return (
    <img
      className={`category-art${compact ? " category-art-compact" : ""}`}
      src={image}
      alt={altText}
      loading="lazy"
      onError={(event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = fallback;
      }}
    />
  );
}
