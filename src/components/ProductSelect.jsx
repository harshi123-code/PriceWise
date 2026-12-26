export default function ProductSelect({
  products,
  value,
  onChange,
  label = "Product",
  required = true,
}) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} required={required}>
        <option value="">Choose a product…</option>
        {products.map((product) => (
          <option value={product.product_id} key={product.product_id}>
            {product.product_id} · {product.product_name}
          </option>
        ))}
      </select>
    </label>
  );
}
