import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

const BASENAME = "/administration";

if (window.location.pathname === "/") {
  const target = BASENAME + (window.location.search || "") + (window.location.hash || "");
  window.history.replaceState({}, "", target);
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter basename={BASENAME}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);