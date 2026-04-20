"use client";

interface Props {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  minScale: number;
  maxScale: number;
}

export default function ZoomControls({ scale, onZoomIn, onZoomOut, minScale, maxScale }: Props) {
  const canZoomIn  = scale > minScale + 0.01;
  const canZoomOut = scale < maxScale - 0.01;

  const btn = (enabled: boolean, onClick: () => void, label: string, symbol: string) => (
    <button
      onClick={enabled ? onClick : undefined}
      title={label}
      style={{
        width: 44,
        height: 44,
        borderRadius: "50%",
        background: enabled ? "#5227ff" : "#1a1a1a",
        border: "5px solid #000",
        color: "#fff",
        fontSize: "1.1rem",
        fontWeight: 700,
        cursor: enabled ? "pointer" : "not-allowed",
        display: "grid",
        placeItems: "center",
        transition: "background 0.2s",
        lineHeight: 1,
        padding: 0,
      }}
    >
      {symbol}
    </button>
  );

  return (
    <div
      style={{
        position: "fixed",
        right: 24,
        bottom: 24,
        zIndex: 50,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
      }}
    >
      {btn(canZoomIn,  onZoomIn,  "Yakınlaştır", "+")}
      {btn(canZoomOut, onZoomOut, "Uzaklaştır",  "−")}
    </div>
  );
}
