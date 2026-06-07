import { Inter } from 'next/font/google';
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
import { getSeoMetadata } from "@/lib/api/seo.service";
import TopLoader from "@/components/TopLoader";
import VisitorTracker from "@/components/VisitorTracker";

// ✅ Next.js optimized font loading
const inter = Inter({
  subsets: ['latin'],
  display: 'swap', // 'swap' means fallback font first, then swap
  variable: '--font-inter',
  preload: true,
  fallback: ['system-ui', 'Arial', 'sans-serif'],
});

export async function generateMetadata() {
  return getSeoMetadata(
    { type: "page", page: "default" },
    {
      title: "Snapcart",
      description: "Welcome to Snapcart, your one-stop shop for all your needs.",
    }
  );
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
        <TopLoader />
        <MarketingScripts />
        <BootstrapClient />
        {/* <GlobalConfigProvider> */}
          <FaviconUpdaterWrapper />
          <HeaderWrapper />
          <RevalidationTrigger /> {/* trigger cache revalidation */}
          <GuestInit />
          <VisitorTracker />
          {children}
          <ToastContainer position="top-right" autoClose={3000} />
          <Footer />
          <FloatingWhatsapp />
        {/* </GlobalConfigProvider> */}
      </body>
    </html>
  );
}
