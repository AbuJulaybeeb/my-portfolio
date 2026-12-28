import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when a link to the site is shared. */
export default async function Image() {
  const photo = await readFile(join(process.cwd(), "public/images/jibril-raji-qasim.jpg"), "base64");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 80px",
          background: "#050705",
          color: "#f1f5f0",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 660 }}>
          <div style={{ display: "flex", fontSize: 76, lineHeight: 1.05, letterSpacing: -3, color: "#39ff14" }}>
            {site.name}
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 34, lineHeight: 1.3 }}>
            Full-stack and Stellar developer for hire
          </div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 28, color: "#9aa69a" }}>
            Nigeria, working remotely
          </div>
        </div>
        <img
          src={`data:image/jpeg;base64,${photo}`}
          alt=""
          width={320}
          height={320}
          style={{ borderRadius: 160, border: "6px solid #39ff14", objectFit: "cover" }}
        />
      </div>
    ),
    size,
  );
}
