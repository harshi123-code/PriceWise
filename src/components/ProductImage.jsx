export default function ProductImage({ product, compact = false }) {
  if (!product?.image_url) return null;
  const apiBase = import.meta.env.VITE_API_BASE_URL || "/api";
  const catalogImageUrl = `${apiBase}/products/${encodeURIComponent(product.product_id)}/image`;

  function handleImageError(event) {
    const image = event.currentTarget;
    const failedSource = Number(image.dataset.imageStep || 0);
    if (failedSource === 0) {
      image.dataset.imageStep = "1";
      image.src = catalogImageUrl;
      return;
    }
    if (failedSource === 1) {
      image.dataset.imageStep = "2";
      image.src = `https://images.weserv.nl/?url=${encodeURIComponent(product.image_url)}&output=webp`;
      return;
    }
    if (compact) image.hidden = true;
    else {
      const frame = image.closest(".product-photo-frame");
      if (frame) frame.dataset.imageState = "unavailable";
      image.remove();
    }
  }

  return (
    <img
      className={`product-photo${compact ? " product-photo-compact" : ""}`}
      src={product.image_url}
      alt={`${product.brand} ${product.product_name}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      onLoad={(event) => {
        const frame = event.currentTarget.closest(".product-photo-frame");
        if (frame) delete frame.dataset.imageState;
      }}
      onError={handleImageError}
    />
  );
}
