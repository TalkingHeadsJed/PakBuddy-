// Ad attribution pass-through (same approach as mukbuddy.com).
// Saves ad click IDs and UTM tags from the landing URL for 90 days and adds them
// to every link that goes to the Floor Lord store, so Meta / Google can credit the sale.

const STORAGE_KEY = "pb_attribution_v1";
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;
const PARAMS = [
    "gclid", "gbraid", "wbraid", "fbclid", "msclkid", "ttclid",
    "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id",
    "gad_source", "gad_campaignid",
];

// Pak Buddy is WooCommerce product 6551 on thefloorlord.com.
export const PAK_PRODUCT_ID = 6551;

function readStored() {
    if (typeof window === "undefined" || !window.localStorage) return null;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (data && data._ts && Date.now() - data._ts > MAX_AGE_MS) {
            window.localStorage.removeItem(STORAGE_KEY);
            return null;
        }
        return data;
    } catch (e) {
        return null;
    }
}

// Call once on page load: stores any ad params in the current URL.
export function captureAttribution() {
    if (typeof window === "undefined" || !window.localStorage) return;
    try {
        const qs = new URLSearchParams(window.location.search);
        const data = readStored() || {};
        let changed = false;
        for (const key of PARAMS) {
            const value = qs.get(key);
            if (value && value !== data[key]) {
                data[key] = value;
                changed = true;
            }
        }
        if (changed) {
            data._ts = Date.now();
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        }
    } catch (e) {
        /* ignore */
    }
}

// Adds the stored ad params to a URL.
export function withAttribution(url) {
    if (!url) return url;
    const data = readStored();
    if (!data) return url;
    const extra = new URLSearchParams();
    for (const key of PARAMS) if (data[key]) extra.set(key, data[key]);
    const qs = extra.toString();
    if (!qs) return url;
    return `${url}${url.includes("?") ? "&" : "?"}${qs}`;
}

// Straight to the Floor Lord checkout with Pak Buddy in the cart, plus the ad params.
export function checkoutUrl(qty = 1) {
    const n = Math.max(1, Math.floor(Number(qty) || 1));
    return withAttribution(
        `https://thefloorlord.com/checkout/?add-to-cart=${PAK_PRODUCT_ID}&quantity=${n}`,
    );
}
