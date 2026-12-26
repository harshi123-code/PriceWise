import { useEffect, useState } from "react";
import { CheckCircle2, CircleHelp, RefreshCw, Server } from "lucide-react";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeading from "../components/PageHeading";
import { getApiError, getHealth } from "../services/api";

export default function SettingsPage() {
  const [status, setStatus] = useState("checking");
  const [error, setError] = useState("");

  async function checkConnection() {
    setStatus("checking");
    setError("");
    try {
      await getHealth();
      setStatus("connected");
    } catch (requestError) {
      setStatus("disconnected");
      setError(getApiError(requestError));
    }
  }

  useEffect(() => {
    let active = true;
    getHealth()
      .then(() => { if (active) setStatus("connected"); })
      .catch((requestError) => {
        if (!active) return;
        setStatus("disconnected");
        setError(getApiError(requestError));
      });
    return () => { active = false; };
  }, []);

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="APPLICATION CONFIGURATION"
        title="Workspace settings"
        description="Review the current connection and data transparency details for this local project."
      />
      <section className="panel settings-panel">
        <div className="settings-row">
          <span className="settings-icon"><Server size={19} /></span>
          <div className="settings-copy">
            <strong>FastAPI service</strong>
            <span>Configured through Vite's local /api proxy</span>
          </div>
          <span className={`connection-state connection-${status}`}>
            <i />{status === "checking" ? "Checking" : status === "connected" ? "Connected" : "Unavailable"}
          </span>
          <button className="button button-outline button-small" onClick={checkConnection} type="button" disabled={status === "checking"}>
            <RefreshCw size={14} /> Check
          </button>
        </div>
        {status === "checking" && <LoadingSpinner label="Checking API health…" />}
        {error && <ErrorMessage message={error} />}
      </section>
      <section className="panel settings-panel">
        <div className="settings-row">
          <span className="settings-icon settings-icon-info"><CircleHelp size={19} /></span>
          <div className="settings-copy">
            <strong>Dataset and privacy</strong>
            <span>All displayed prices and reviews come from the project's local synthetic sample CSV files.</span>
          </div>
          <CheckCircle2 className="settings-check" size={19} />
        </div>
      </section>
    </div>
  );
}
