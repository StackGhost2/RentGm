import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import "./styles/global.css";

// This is the app entry point.
// It finds the root div in index.html and mounts the React app into it.
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {/* StrictMode helps catch React development warnings and unsafe code patterns */}
    <App />
  </React.StrictMode>,
);
