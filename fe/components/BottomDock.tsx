"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ZoomIn, ZoomOut, Plus, BookOpen } from "lucide-react";
import type { InfiniteMenuState } from "./InfiniteMenu";

interface Props {
  globeState: InfiniteMenuState;
  scale: number;
  minScale: number;
  maxScale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onAddClick: () => void;
  onStoryClick: () => void;
}

// ─── Dock Button ──────────────────────────────────────────────────────────────
function DockBtn({
  onClick,
  disabled = false,
  title,
  variant = "ghost",
  children,
}: {
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
  variant?: "ghost" | "primary";
  children: React.ReactNode;
}) {
  return (
    <motion.button
      onClick={!disabled ? onClick : undefined}
      title={title}
      whileHover={!disabled ? { scale: 1.12, y: -3 } : {}}
      whileTap={!disabled ? { scale: 0.92 } : {}}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
      style={{
        width: 44,
        height: 44,
        borderRadius: "50%",
        border: "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: disabled ? "not-allowed" : "pointer",
        flexShrink: 0,
        ...(variant === "primary"
          ? {
              background: "rgba(107, 63, 255, 0.35)",
              backdropFilter: "blur(16px) saturate(160%)",
              WebkitBackdropFilter: "blur(16px) saturate(160%)",
              border: "1px solid rgba(139, 92, 255, 0.45)",
              color: "#fff",
              boxShadow: "0 0 16px rgba(82, 39, 255, 0.3)",
            }
          : {
              background: disabled
                ? "rgba(255,255,255,0.03)"
                : "rgba(255,255,255,0.08)",
              backdropFilter: "blur(16px) saturate(160%)",
              WebkitBackdropFilter: "blur(16px) saturate(160%)",
              border: `1px solid ${disabled ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.12)"}`,
              color: disabled ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.8)",
            }),
      }}
    >
      {children}
    </motion.button>
  );
}

// ─── Divider ──────────────────────────────────────────────────────────────────
const Divider = () => (
  <div
    style={{
      width: 1,
      height: 24,
      background: "rgba(255,255,255,0.1)",
      flexShrink: 0,
    }}
  />
);

// ─── BottomDock ───────────────────────────────────────────────────────────────
export default function BottomDock({
  globeState,
  scale,
  minScale,
  maxScale,
  onZoomIn,
  onZoomOut,
  onAddClick,
  onStoryClick,
}: Props) {
  const { activeItem, isMoving } = globeState;
  const canZoomIn  = scale > minScale + 0.01;
  const canZoomOut = scale < maxScale - 0.01;
  const showStory  = !!activeItem && !isMoving;

  return (
    <motion.div
      animate={isMoving ? { y: 80, opacity: 0 } : { y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      style={{
        position: "fixed",
        bottom: 28,
        left: "50%",
        x: "-50%",
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "8px 14px",
        background: "rgba(255,255,255,0.06)",
        backdropFilter: "blur(28px) saturate(180%)",
        WebkitBackdropFilter: "blur(28px) saturate(180%)",
        border: "1px solid rgba(255,255,255,0.14)",
        borderRadius: 9999,
        boxShadow:
          "0 8px 32px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.08) inset",
      }}
    >
      {/* Zoom controls */}
      <DockBtn onClick={onZoomIn}  disabled={!canZoomIn}  title="Yakınlaştır">
        <ZoomIn size={18} />
      </DockBtn>
      <DockBtn onClick={onZoomOut} disabled={!canZoomOut} title="Uzaklaştır">
        <ZoomOut size={18} />
      </DockBtn>

      <Divider />

      {/* Add memory */}
      <DockBtn onClick={onAddClick} variant="primary" title="Yeni anı ekle">
        <Plus size={18} />
      </DockBtn>

      {/* Story button — slides in when a memory is focused */}
      <AnimatePresence>
        {showStory && (
          <>
            <motion.div
              key="story-divider"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 1 }}
              exit={{ opacity: 0, width: 0 }}
              style={{ height: 24, background: "rgba(255,255,255,0.1)", flexShrink: 0 }}
            />
            <motion.button
              key="story-btn"
              initial={{ opacity: 0, scale: 0.5, width: 0 }}
              animate={{ opacity: 1, scale: 1, width: 44 }}
              exit={{ opacity: 0, scale: 0.5, width: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
              onClick={onStoryClick}
              title={activeItem?.title ? `"${activeItem.title}" hikayesini aç` : "Hikayeyi aç"}
              whileHover={{ scale: 1.12, y: -3 }}
              whileTap={{ scale: 0.92 }}
              style={{
                height: 44,
                borderRadius: 9999,
                border: "1px solid rgba(139, 92, 255, 0.45)",
                background: "rgba(107, 63, 255, 0.35)",
                backdropFilter: "blur(16px) saturate(160%)",
                WebkitBackdropFilter: "blur(16px) saturate(160%)",
                color: "#fff",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                padding: "0 14px",
                fontSize: "0.8rem",
                fontWeight: 600,
                letterSpacing: "0.03em",
                whiteSpace: "nowrap",
                overflow: "hidden",
                boxShadow: "0 0 12px rgba(82,39,255,0.25)",
                flexShrink: 0,
              }}
            >
              <BookOpen size={18} />
            </motion.button>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
