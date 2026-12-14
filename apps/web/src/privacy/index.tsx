import React from "react";
import ReactDOM from "react-dom/client";
import "@aw/ui/fonts";
import "../index.scss";
import { PrivacyPage } from "./PrivacyPage";

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
root.render(
  <React.StrictMode>
    <PrivacyPage />
  </React.StrictMode>,
);
