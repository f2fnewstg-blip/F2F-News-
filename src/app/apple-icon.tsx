import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Apple touch icon for home-screen bookmarks. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#071B55",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 140,
            height: 72,
            background: "#ED101B",
            transform: "skewX(-12deg)",
            borderRadius: 8,
          }}
        >
          <span
            style={{
              color: "#FFFFFF",
              fontSize: 48,
              fontWeight: 800,
              fontStyle: "italic",
              letterSpacing: -1,
              transform: "skewX(12deg)",
              lineHeight: 1,
            }}
          >
            F2F
          </span>
        </div>
        <div
          style={{
            marginTop: 10,
            width: 120,
            height: 14,
            background: "#0755D9",
            transform: "skewX(-12deg)",
            borderRadius: 4,
          }}
        />
      </div>
    ),
    { ...size },
  );
}
