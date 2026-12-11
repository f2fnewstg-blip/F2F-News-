import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** Compact F2F tab icon — readable at 16–32px. */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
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
            width: 28,
            height: 20,
            background: "#ED101B",
            transform: "skewX(-12deg)",
            borderRadius: 2,
          }}
        >
          <span
            style={{
              color: "#FFFFFF",
              fontSize: 12,
              fontWeight: 800,
              fontStyle: "italic",
              letterSpacing: -0.5,
              transform: "skewX(12deg)",
              lineHeight: 1,
            }}
          >
            F2F
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
