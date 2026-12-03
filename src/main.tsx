// Lets the Prompify builder show a picture of this app in the project list; inert elsewhere.
import './prompify-preview';
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./theme.css";
import App from "./App.tsx";
import { APP } from "./config/app";
import { THEME_MODE } from "./prompify-settings";

document.title = APP.name;

// First visit: start in the style's mode (the package's light / dark switch stores the choice here).
const THEME_KEY = "RaStore.theme";
try {
  if (!localStorage.getItem(THEME_KEY)) localStorage.setItem(THEME_KEY, JSON.stringify(THEME_MODE));
} catch {
  // storage unavailable: the package falls back to the system setting
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
