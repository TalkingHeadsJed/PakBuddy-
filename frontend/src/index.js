import React, { useEffect, useRef } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import "@/index.css";
import App from "@/App";
import AdsPage from "@/pages/AdsPage";
import { captureAttribution } from "@/lib/attribution";

// Save ad click IDs / UTM tags before the first render so every store link carries them.
captureAttribution();

// Fire a Meta Pixel PageView on every client-side route change.
// The initial PageView is already sent by the base pixel code in index.html,
// so we skip the first render to avoid double-counting it.
const MetaPixelRouteTracker = () => {
    const location = useLocation();
    const isFirst = useRef(true);
    useEffect(() => {
        if (isFirst.current) {
            isFirst.current = false;
            return;
        }
        if (typeof window !== "undefined" && typeof window.fbq === "function") {
            window.fbq("track", "PageView");
        }
    }, [location.pathname, location.search]);
    return null;
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
    <React.StrictMode>
        <BrowserRouter>
            <MetaPixelRouteTracker />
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
