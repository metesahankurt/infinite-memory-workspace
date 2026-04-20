"use client";

interface Props {
  onClick: () => void;
}

export default function FloatingAddButton({ onClick }: Props) {
  return (
    <button
      onClick={onClick}
      title="Evrenine yeni bir an ekle"
      style={{
        position: "fixed",
        bottom: 32,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 50,
        width: 60,
        height: 60,
        borderRadius: "50%",
        background: "#5227ff",
        border: "5px solid #000",
        color: "#fff",
        fontSize: "1.6rem",
        fontWeight: 700,
        lineHeight: 1,
        cursor: "pointer",
        display: "grid",
        placeItems: "center",
      }}
    >
      +
    </button>
  );
}
