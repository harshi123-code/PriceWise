import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15000,
});

export const getHealth = () => api.get("/health").then(({ data }) => data);
export const getDashboardSummary = () =>
  api.get("/dashboard/summary").then(({ data }) => data);
export const getProducts = () =>
  api.get("/products").then(({ data }) => data);
export const getProductComparison = (productId) =>
  api.get(`/products/${encodeURIComponent(productId)}/comparison`).then(({ data }) => data);
export const predictPrice = (payload) =>
  api.post("/predict-price", payload).then(({ data }) => data);
export const findAlternatives = (payload) =>
  api.post("/alternatives", payload).then(({ data }) => data);
export const analyzeReviews = (payload) =>
  api.post("/analyze-reviews", payload).then(({ data }) => data);
export const optimizeBasket = (payload) =>
  api.post("/optimize-basket", payload).then(({ data }) => data);
export const calculateFinalPrice = (payload) =>
  api.post("/final-price", payload).then(({ data }) => data);

export function getApiError(error) {
  return (
    error.response?.data?.detail ||
    error.response?.data?.error ||
    error.message ||
    "Something went wrong. Please try again."
  );
}
