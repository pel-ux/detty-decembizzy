import { ImageResponse } from "next/og";

export function renderIcon(size: number, maskable: boolean) {
  const art = Math.round(size * (maskable ? 0.58 : 0.8)); // maskable icons need a safe margin
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b6b3a",
        }}
      >
        <svg width={art} height={art} viewBox="0 0 100 100">
          <ellipse cx="50" cy="72" rx="29" ry="24" fill="#ffffff" />
          <circle cx="50" cy="48" r="22" fill="#8d5524" />
          <path d="M24 42 Q50 -8 76 42 Z" fill="#c41e3a" />
          <rect x="21" y="36" width="58" height="11" rx="5.5" fill="#ffffff" />
          <circle cx="50" cy="16" r="6" fill="#ffffff" />
          <circle cx="42" cy="52" r="2.6" fill="#1f1a17" />
          <circle cx="58" cy="52" r="2.6" fill="#1f1a17" />
          <ellipse cx="50" cy="63" rx="13" ry="5" fill="#ffffff" />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}