import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "@/index.css";
import App from "@/App";
import AdsPage from "@/pages/AdsPage";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
    <React.StrictMode>
        <BrowserRouter>
            <Routes>
                {/* New high-conversion landing page is now the homepage */}
                <Route path="/" element={<AdsPage />} />
                {/* Keep /ads working as an alias for live ad campaigns */}
                <Route path="/ads" element={<AdsPage />} />
                {/* Previous homepage preserved as a hidden legacy fallback */}
                <Route path="/legacy" element={<App />} />
                {/* Any unknown route falls back to the main landing page */}
                <Route path="*" element={<AdsPage />} />
            </Routes>
        </BrowserRouter>
    </React.StrictMode>,
);
