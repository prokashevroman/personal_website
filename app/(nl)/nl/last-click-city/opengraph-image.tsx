import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og-image";

// Same reason as the English twin: /nl/last-click-city declares its own
// `openGraph`, which suppresses the parent segment's image.
export const alt = "Last Click City — archief";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgImage({
    eyebrow: "Archief · 2019–2024",
    headline: "Last Click City",
    meta: "Digitale analytics, Google Analytics, BigQuery, attributie.",
  });
}
