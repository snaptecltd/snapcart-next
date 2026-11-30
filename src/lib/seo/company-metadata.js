// Only brand visible metadata text. URLs, image paths and verification values stay intact.
export function companyName(config) {
  return String(config?.company_name || process.env.NEXT_PUBLIC_COMPANY_NAME || "Online Store").trim() || "Online Store";
}

export function brandMetadata(metadata, company) {
  if (Array.isArray(metadata)) return metadata.map(value => brandMetadata(value, company));
  if (!metadata || typeof metadata !== "object") return metadata;
  if (Object.getPrototypeOf(metadata) !== Object.prototype) return metadata;
  return Object.fromEntries(Object.entries(metadata).map(([key, value]) => [
    key,
    ["title", "description", "siteName", "alt", "absolute", "default", "template"].includes(key) && typeof value === "string"
      ? value.replace(/\bsnapcart\b|\{\{company\}\}/gi, () => company)
      : value && typeof value === "object" ? brandMetadata(value, company) : value,
  ]));
}
