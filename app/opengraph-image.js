import { ImageResponse } from "next/og";
import { COMPANY } from "@/lib/site";

export const alt = `${COMPANY.name}: heating and cooling in ${COMPANY.city}, ${COMPANY.region}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#14263d",
          color: "#f8f4ea",
          borderBottom: "28px solid #b3411a",
        }}
      >
        <div style={{ fontSize: 40, color: "#f2b441" }}>{COMPANY.name}</div>
        <div style={{ fontSize: 88, lineHeight: 1.1 }}>
          Know the price range before we knock.
        </div>
        <div style={{ fontSize: 32 }}>Portfolio demo. Fictional company.</div>
      </div>
    ),
    size,
  );
}
