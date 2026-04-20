"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Memory } from "@/lib/strapi";
import { getStrapiImageUrl } from "@/lib/strapi";
import Image from "next/image";

interface Props {
  memories: Memory[];
  onMemoryClick: (memory: Memory) => void;
}

interface Viewport {
  x: number;
  y: number;
}

const CELL_SIZE = 120;

export default function InfiniteCanvas({ memories, onMemoryClick }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState<Viewport>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const dragStart = useRef<{ mx: number; my: number; vx: number; vy: number } | null>(null);

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest("[data-memory]")) return;
      setIsDragging(true);
      dragStart.current = { mx: e.clientX, my: e.clientY, vx: viewport.x, vy: viewport.y };
    },
    [viewport]
  );

  const onMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging || !dragStart.current) return;
      const dx = e.clientX - dragStart.current.mx;
      const dy = e.clientY - dragStart.current.my;
      setViewport({ x: dragStart.current.vx + dx, y: dragStart.current.vy + dy });
    },
    [isDragging]
  );

  const onMouseUp = useCallback(() => {
    setIsDragging(false);
    dragStart.current = null;
  }, []);

  useEffect(() => {
    window.addEventListener("mouseup", onMouseUp);
    return () => window.removeEventListener("mouseup", onMouseUp);
  }, [onMouseUp]);

  // Touch support
  const touchStart = useRef<{ tx: number; ty: number; vx: number; vy: number } | null>(null);

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      const t = e.touches[0];
      touchStart.current = { tx: t.clientX, ty: t.clientY, vx: viewport.x, vy: viewport.y };
    },
    [viewport]
  );

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStart.current.tx;
    const dy = t.clientY - touchStart.current.ty;
    setViewport({ x: touchStart.current.vx + dx, y: touchStart.current.vy + dy });
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0"
      style={{ zIndex: 1, cursor: isDragging ? "grabbing" : "grab" }}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={() => (touchStart.current = null)}
    >
      <div
        style={{
          position: "absolute",
          transform: `translate(${viewport.x}px, ${viewport.y}px)`,
          willChange: "transform",
        }}
      >
        <AnimatePresence>
          {memories.map((memory) => {
            const imgUrl = getStrapiImageUrl(memory.image?.url);
            if (!imgUrl) return null;
            const isHovered = hoveredId === memory.id;

            return (
              <motion.div
                key={memory.id}
                data-memory="true"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                style={{
                  position: "absolute",
                  left: memory.positionX + window.innerWidth / 2,
                  top: memory.positionY + window.innerHeight / 2,
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  transform: "translate(-50%, -50%)",
                  cursor: "pointer",
                }}
                whileHover={{ scale: 1.15 }}
                onHoverStart={() => setHoveredId(memory.id)}
                onHoverEnd={() => setHoveredId(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onMemoryClick(memory);
                }}
              >
                {/* Star glow ring */}
                <div
                  style={{
                    position: "absolute",
                    inset: -4,
                    borderRadius: "50%",
                    background: isHovered
                      ? "radial-gradient(circle, rgba(180,140,255,0.5) 0%, transparent 70%)"
                      : "radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)",
                    transition: "background 0.3s",
                    animation: "starPulse 3s ease-in-out infinite",
                  }}
                />

                {/* Image cell */}
                <div
                  style={{
                    width: CELL_SIZE,
                    height: CELL_SIZE,
                    borderRadius: "50%",
                    overflow: "hidden",
                    border: isHovered
                      ? "2px solid rgba(200,160,255,0.9)"
                      : "2px solid rgba(255,255,255,0.25)",
                    transition: "border 0.3s",
                    position: "relative",
                  }}
                >
                  <Image
                    src={imgUrl}
                    alt={memory.title || "Memory"}
                    fill
                    style={{ objectFit: "cover" }}
                    sizes={`${CELL_SIZE}px`}
                    draggable={false}
                  />
                </div>

                {/* Title tooltip on hover */}
                {isHovered && memory.title && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      position: "absolute",
                      top: "110%",
                      left: "50%",
                      transform: "translateX(-50%)",
                      whiteSpace: "nowrap",
                      background: "rgba(0,0,0,0.75)",
                      color: "#e5e7eb",
                      fontSize: "0.7rem",
                      padding: "2px 8px",
                      borderRadius: 9999,
                      pointerEvents: "none",
                    }}
                  >
                    {memory.title}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
