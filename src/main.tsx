// ✅ main.tsx - CORRECTO
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom"; // ✅ Importa de react-router-dom
import { Provider } from "react-redux";
import { store } from "./store/index.ts";
import App from "./App.tsx";
import "./assets/styles/global.scss";
import "./assets/styles/index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        {" "}
        {/* ✅ BrowserRouter debe estar AQUÍ */}
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
