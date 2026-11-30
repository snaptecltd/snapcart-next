import { Inter } from 'next/font/google';
import Script from "next/script";
import "bootstrap/dist/css/bootstrap.min.css";
import BootstrapClient from "@/components/BootstrapClient";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./globals.css";
import FloatingWhatsapp from "@/components/common/FloatingWhatsapp";
import RevalidationTrigger from "@/components/RevalidationTrigger";

import HeaderWrapper from "@/components/HeaderWrapper"; // Import the wrapper
import Footer from "../components/Footer";
import FaviconUpdaterWrapper from "../components/FaviconUpdaterWrapper";
import GuestInit from "./GuestInit";
import MarketingScripts from "@/components/MarketingScripts";
import MetaPixelEvents from "@/components/MetaPixelEvents";
import { getSeoMetadata } from "@/lib/api/seo.service";
import TopLoader from "@/components/TopLoader";
import VisitorTracker from "@/components/VisitorTracker";
import MarketingOfferPopup from "./home/partials/MarketingOfferPopup";

const tabEntryBootstrapScript = `
(function () {
  var entryKey = "snapcart_tab_entry_path";
  var prefix = "snapcart_tab_state:";

  function hasTabState() {
    return typeof window.name === "string" && window.name.indexOf(prefix) === 0;
  }

  function readState() {
    try {
      return hasTabState() ? JSON.parse(window.name.slice(prefix.length)) || {} : {};
    } catch (e) {
      return {};
    }
  }

  function writeState(state) {
    try {
      window.name = prefix + JSON.stringify(state);
    } catch (e) {}
  }

  function getStoredEntry() {
    try {
      return window.sessionStorage ? window.sessionStorage.getItem(entryKey) : null;
    } catch (e) {
      return null;
    }
  }

  function setStoredEntry(value) {
    try {
      if (window.sessionStorage) {
        window.sessionStorage.setItem(entryKey, value);
      }
    } catch (e) {}
  }

  var currentPath = window.location.pathname || "/";
  var state = readState();
  var storedEntry = state[entryKey] || getStoredEntry();
  var isFreshContext = !window.history || window.history.length <= 1;
  var hasSameOriginReferrer = false;

  try {
    hasSameOriginReferrer = Boolean(document.referrer) && new URL(document.referrer).origin === window.location.origin;
  } catch (e) {}

  if (
    !hasTabState() ||
    (isFreshContext && storedEntry && storedEntry !== currentPath) ||
    (currentPath === "/" && !hasSameOriginReferrer && storedEntry !== currentPath)
  ) {
    state[entryKey] = currentPath;
    writeState(state);
    setStoredEntry(currentPath);
    return;
  }

  if (!storedEntry) {
    state[entryKey] = currentPath;
    writeState(state);
    setStoredEntry(currentPath);
  }
})();
`;

// ✅ Next.js optimized font loading
const inter = Inter({
  subsets: ['latin'],
  display: 'swap', // 'swap' means fallback font first, then swap
  variable: '--font-inter',
  preload: true,
  fallback: ['system-ui', 'Arial', 'sans-serif'],
});

export async function generateMetadata() {
  const metadata = await getSeoMetadata(
    { type: "page", page: "default" },
    {
      title: "{{company}}",
      description: "Welcome to {{company}}, your one-stop shop for all your needs.",
    }
  );
  // Canonicals and page URLs belong to each route, rather than the shared layout.
  if (metadata.alternates) delete metadata.alternates.canonical;
  if (metadata.openGraph) delete metadata.openGraph.url;
  return metadata;
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/* Load Bootstrap CSS in head */}
        {/* <link 
          rel="preload" 
          as="style" 
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" 
          integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH" 
          crossOrigin="anonymous"
        /> */}
      </head>
      <body  className={inter.className}>
        <Script id="snapcart-tab-entry" strategy="beforeInteractive">
          {tabEntryBootstrapScript}
        </Script>
        <TopLoader />
        <MarketingScripts />
        <MetaPixelEvents />
        <BootstrapClient />
        {/* <GlobalConfigProvider> */}
          <FaviconUpdaterWrapper />
          <HeaderWrapper />
          <RevalidationTrigger /> {/* trigger cache revalidation */}
          <GuestInit />
          <VisitorTracker />
          <MarketingOfferPopup />
          {children}
          <ToastContainer position="top-right" autoClose={3000} />
          <Footer />
          <FloatingWhatsapp />
        {/* </GlobalConfigProvider> */}
      </body>
    </html>
  );
}
