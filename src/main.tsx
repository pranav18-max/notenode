import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { ToastProvider } from "./components/Toast";
import { AuthProvider } from "./lib/auth";
import { FxProvider } from "./lib/fx";
import "./styles/global.css";
import "./styles/components.css";
import "./styles/kinetic.css";
import "./styles/shell.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <FxProvider>
        <AuthProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </AuthProvider>
      </FxProvider>
    </BrowserRouter>
  </React.StrictMode>
);
