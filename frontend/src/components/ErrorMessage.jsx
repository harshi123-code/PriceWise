import { AlertCircle } from "lucide-react";

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-message" role="alert">
      <AlertCircle size={19} aria-hidden="true" />
      <span>{message}</span>
      {onRetry && (
        <button className="button button-quiet" onClick={onRetry} type="button">
          Try again
        </button>
      )}
    </div>
  );
}
