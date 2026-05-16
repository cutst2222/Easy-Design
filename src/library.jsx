import React from "react";
import { createRoot } from "react-dom/client";
import { EasyDesignApp } from "./ui/EasyDesignApp.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <EasyDesignApp mode="library" />
  </React.StrictMode>
);
