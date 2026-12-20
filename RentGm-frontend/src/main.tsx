import "./styles/global.css";
import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import { initializeAccountData } from "./data/initializeAccountData";
import {
  getDemoSessionSnapshot,
  initializeDemoSession,
} from "./data/demoSession";

const root = ReactDOM.createRoot(document.getElementById("root")!);

const preloadAccountData = async () => {
  await initializeDemoSession();
  const session = getDemoSessionSnapshot();
  if (!session) return;
  await initializeAccountData(session);
};

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
void preloadAccountData();
