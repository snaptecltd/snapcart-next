"use client";

import { useState } from "react";
import { useGlobalConfig } from "@/context/GlobalConfigContext";

export default function FloatingWhatsapp() {
  const [showGreeting, setShowGreeting] = useState(true);
  const { data: config } = useGlobalConfig() || {};
  const companyWhatsapp = config?.company_whatsapp;
  const whatsappActive = companyWhatsapp?.status === "1";
  // Remove + from phone if present
  const whatsappNumber = (companyWhatsapp?.phone || "").replace(/^\+/, "");
  const message = encodeURIComponent("Hello! I need assistance regarding a product.");
console.log("WhatsApp Config:", { config, whatsappNumber });
  if (!whatsappActive || !whatsappNumber) return null;

  return (
    <>
      {/* Greeting Bubble */}
      {showGreeting && (
        <div
          style={{
            position: "fixed",
            bottom: 95,
            right: 20,
            background: "#fff",
            padding: "10px 14px",
            borderRadius: 12,
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            fontSize: 14,
            maxWidth: 220,
            zIndex: 9999,
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: 4 }}>
            Need Help?
          </div>
          <div style={{ fontSize: 13, color: "#555" }}>
            Chat with us on WhatsApp 👋
          </div>

          <button
            onClick={() => setShowGreeting(false)}
            style={{
              position: "absolute",
              top: 6,
              right: 8,
              border: "none",
              background: "transparent",
              fontSize: 14,
              cursor: "pointer",
              color: "#999",
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* WhatsApp Floating Button */}
      <a
        href={`https://wa.me/${whatsappNumber}?text=${message}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          position: "fixed",
          bottom: 20,
          right: 20,
          width: 60,
          height: 60,
          backgroundColor: "#25D366",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 6px 16px rgba(0,0,0,0.25)",
          zIndex: 9999,
          transition: "transform 0.2s ease",
          textDecoration: "none",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        <i
          className="fab fa-whatsapp"
          style={{ color: "#fff", fontSize: 28 }}
        ></i>
      </a>
    </>
  );
}