"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import StoryPanel from "@/components/StoryPanel";
import ImageUploadModal from "@/components/ImageUploadModal";
import BottomDock from "@/components/BottomDock";
import { fetchMemories, getStrapiImageUrl } from "@/lib/strapi";
import type { Memory } from "@/lib/strapi";
import type { InfiniteMenuProps, InfiniteMenuState, InfiniteMenuItem as MenuItem } from "@/components/InfiniteMenu";

const InfiniteMenu = dynamic<InfiniteMenuProps>(
  () => import("@/components/InfiniteMenu"),
  { ssr: false }
);

function memoryToMenuItem(memory: Memory): MenuItem | null {
  const imgUrl = getStrapiImageUrl(memory.image?.url);
  if (!imgUrl) return null;
  const storyPreview = memory.story
    ? memory.story.replace(/<[^>]*>/g, "").slice(0, 60) + (memory.story.length > 60 ? "…" : "")
    : "";
  return { image: imgUrl, title: memory.title ?? "", description: storyPreview, memory };
}

const EMPTY_GLOBE_STATE: InfiniteMenuState = { activeItem: null, isMoving: false };

export default function Home() {
  const MIN_SCALE = 0.6;
  const MAX_SCALE = 2.4;
  const ZOOM_STEP = 0.3;

  const [memories,       setMemories]       = useState<Memory[]>([]);
  const [menuItems,      setMenuItems]      = useState<MenuItem[]>([]);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [uploadOpen,     setUploadOpen]     = useState(false);
  const [loading,        setLoading]        = useState(true);
  const [scale,          setScale]          = useState(1.5);
  const [globeState,     setGlobeState]     = useState<InfiniteMenuState>(EMPTY_GLOBE_STATE);

  const zoomIn  = () => setScale(s => Math.max(MIN_SCALE, parseFloat((s - ZOOM_STEP).toFixed(2))));
  const zoomOut = () => setScale(s => Math.min(MAX_SCALE, parseFloat((s + ZOOM_STEP).toFixed(2))));

  useEffect(() => {
    fetchMemories()
      .then((data) => {
        setMemories(data);
        setMenuItems(data.map(memoryToMenuItem).filter((i): i is MenuItem => i !== null));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleMemoryCreated = useCallback((memory: Memory) => {
    setMemories((prev) => {
      const next = [memory, ...prev];
      setMenuItems(next.map(memoryToMenuItem).filter((i): i is MenuItem => i !== null));
      return next;
    });
  }, []);

  const handleMemoryUpdate = useCallback((updated: Memory) => {
    setMemories((prev) => {
      const next = prev.map((m) => (m.id === updated.id ? updated : m));
      setMenuItems(next.map(memoryToMenuItem).filter((i): i is MenuItem => i !== null));
      return next;
    });
    setSelectedMemory(updated);
  }, []);

  const handleStoryOpen = useCallback(() => {
    if (globeState.activeItem?.memory) {
      setSelectedMemory(globeState.activeItem.memory);
    }
  }, [globeState.activeItem]);

  const activeMemory = globeState.activeItem?.memory;
  const storyPreview = activeMemory?.story
    ? activeMemory.story.replace(/<[^>]*>/g, "").slice(0, 120) + "..."
    : null;
  const showOverlay = !!activeMemory && !globeState.isMoving;

  return (
    <main style={{ position: "fixed", inset: 0, overflow: "hidden", background: "#000" }}>

      {!loading && menuItems.length > 0 && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1 }}>
          <InfiniteMenu
            items={menuItems}
            scale={scale}
            onItemClick={setSelectedMemory}
            onStateChange={setGlobeState}
            hideControls
          />
        </div>
      )}

      {loading && (
        <div style={{
          position: "fixed", inset: 0, display: "flex",
          alignItems: "center", justifyContent: "center",
          zIndex: 5, color: "rgba(255,255,255,0.3)",
          fontSize: "0.85rem", letterSpacing: "0.1em",
        }}>
          Evren yükleniyor...
        </div>
      )}

      {!loading && memories.length === 0 && (
        <div style={{
          position: "fixed", inset: 0, display: "flex",
          alignItems: "center", justifyContent: "center",
          zIndex: 2, pointerEvents: "none",
        }}>
          <p style={{
            color: "rgba(255,255,255,0.2)", fontSize: "0.9rem",
            letterSpacing: "0.08em", textAlign: "center",
            maxWidth: 260, lineHeight: 1.6,
          }}>
            Evrenin henüz boş.<br />Aşağıdaki + ile ilk anını ekle.
          </p>
        </div>
      )}

      <StoryPanel
        memory={selectedMemory}
        onClose={() => setSelectedMemory(null)}
        onUpdate={handleMemoryUpdate}
      />

      <ImageUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onCreated={handleMemoryCreated}
      />

      {/* Title — left side */}
      <AnimatePresence>
        {showOverlay && (
          <div style={{
            position: "fixed",
            left: "6vw",
            top: 0,
            bottom: 0,
            zIndex: 10,
            pointerEvents: "none",
            display: "flex",
            alignItems: "center",
          }}>
            <motion.p
              key={`title-${activeMemory.id}`}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              style={{
                color: "#fff",
                fontSize: "clamp(2rem, 3.5vw, 3.2rem)",
                fontWeight: 800,
                margin: 0,
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
                maxWidth: "18vw",
                textShadow: "0 2px 32px rgba(0,0,0,0.9)",
              }}
            >
              {activeMemory.title || "Başlıksız"}
            </motion.p>
          </div>
        )}
      </AnimatePresence>

      {/* Story preview — right side */}
      <AnimatePresence>
        {showOverlay && storyPreview && (
          <div style={{
            position: "fixed",
            right: "6vw",
            top: 0,
            bottom: 0,
            zIndex: 10,
            pointerEvents: "none",
            display: "flex",
            alignItems: "center",
          }}>
            <motion.p
              key={`preview-${activeMemory.id}`}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ type: "spring", stiffness: 260, damping: 28, delay: 0.05 }}
              style={{
                color: "rgba(255,255,255,0.65)",
                fontSize: "clamp(0.85rem, 1.4vw, 1.05rem)",
                margin: 0,
                lineHeight: 1.7,
                maxWidth: "18vw",
                textShadow: "0 2px 16px rgba(0,0,0,0.6)",
              }}
            >
              {storyPreview}
            </motion.p>
          </div>
        )}
      </AnimatePresence>

      <BottomDock
        globeState={globeState}
        scale={scale}
        minScale={MIN_SCALE}
        maxScale={MAX_SCALE}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onAddClick={() => setUploadOpen(true)}
        onStoryClick={handleStoryOpen}
      />
    </main>
  );
}
