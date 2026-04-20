"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Expand } from "lucide-react";
import type { Memory } from "@/lib/strapi";
import { getStrapiImageUrl, updateMemoryStory } from "@/lib/strapi";
import Image from "next/image";

interface Props {
  memory: Memory | null;
  onClose: () => void;
  onUpdate: (updated: Memory) => void;
}

export default function StoryPanel({ memory, onClose, onUpdate }: Props) {
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    if (memory) {
      setTitle(memory.title ?? "");
      setStory(memory.story ?? "");
      setSaved(false);
      setLightbox(false);
    }
  }, [memory]);

  const handleSave = async () => {
    if (!memory) return;
    setSaving(true);
    try {
      await updateMemoryStory(memory.documentId, story, title);
      onUpdate({ ...memory, story, title });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const imgUrl = memory?.image ? getStrapiImageUrl(memory.image.url) : null;

  return (
    <>
      <AnimatePresence>
        {memory && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.5)",
                zIndex: 10,
              }}
            />

            {/* Panel */}
            <motion.aside
              key="panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              style={{
                position: "fixed",
                top: 0,
                right: 0,
                bottom: 0,
                width: "min(460px, 92vw)",
                background: "rgba(10,10,16,0.92)",
                backdropFilter: "blur(32px) saturate(180%)",
                WebkitBackdropFilter: "blur(32px) saturate(180%)",
                borderLeft: "1px solid rgba(255,255,255,0.1)",
                zIndex: 20,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              {/* Hero image — tall */}
              {imgUrl ? (
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "42vh",
                    flexShrink: 0,
                    cursor: "zoom-in",
                  }}
                  onClick={() => setLightbox(true)}
                >
                  <Image
                    src={imgUrl}
                    alt={memory.title || "Memory"}
                    fill
                    style={{ objectFit: "cover" }}
                    sizes="460px"
                  />
                  {/* gradient */}
                  <div style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(to bottom, rgba(0,0,0,0.05) 50%, rgba(10,10,16,0.95) 100%)",
                  }} />

                  {/* expand hint */}
                  <div style={{
                    position: "absolute",
                    bottom: 12,
                    right: 12,
                    background: "rgba(0,0,0,0.45)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: 8,
                    padding: "5px 8px",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    color: "rgba(255,255,255,0.7)",
                    fontSize: "0.7rem",
                    fontWeight: 500,
                    pointerEvents: "none",
                  }}>
                    <Expand size={12} />
                    Tam ekran
                  </div>

                  {/* Close button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); onClose(); }}
                    style={{
                      position: "absolute",
                      top: 14,
                      right: 14,
                      background: "rgba(0,0,0,0.45)",
                      backdropFilter: "blur(8px)",
                      border: "1px solid rgba(255,255,255,0.15)",
                      borderRadius: "50%",
                      width: 34,
                      height: 34,
                      color: "rgba(255,255,255,0.8)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={onClose}
                  style={{
                    alignSelf: "flex-end",
                    margin: "14px 14px 0 0",
                    background: "transparent",
                    border: "none",
                    color: "rgba(255,255,255,0.5)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    padding: 4,
                  }}
                >
                  <X size={18} />
                </button>
              )}

              {/* Content */}
              <div style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                padding: "20px 24px 24px",
                gap: 14,
                overflowY: "auto",
              }}>
                {/* Title */}
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Bu anının başlığı..."
                  style={{
                    background: "transparent",
                    border: "none",
                    borderBottom: "1px solid rgba(255,255,255,0.12)",
                    color: "#fff",
                    fontSize: "1.3rem",
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                    outline: "none",
                    padding: "4px 0 10px",
                    width: "100%",
                    fontFamily: "inherit",
                  }}
                />

                {/* Story label */}
                <p style={{
                  color: "rgba(255,255,255,0.3)",
                  fontSize: "0.68rem",
                  fontWeight: 600,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  margin: 0,
                }}>
                  Hikaye
                </p>

                {/* Textarea */}
                <textarea
                  className="story-textarea"
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                  placeholder="Bu an hakkında bir şeyler yaz..."
                  style={{ flex: 1, minHeight: 160, fontFamily: "inherit", fontSize: "0.95rem" }}
                />

                {/* Save */}
                <button
                  onClick={handleSave}
                  disabled={saving}
                  style={{
                    background: saved ? "rgba(100,220,120,0.15)" : "rgba(120,80,220,0.2)",
                    backdropFilter: "blur(16px)",
                    WebkitBackdropFilter: "blur(16px)",
                    border: `1px solid ${saved ? "rgba(100,220,120,0.4)" : "rgba(139,92,255,0.4)"}`,
                    color: saved ? "rgba(100,220,120,0.9)" : "rgba(200,160,255,0.9)",
                    borderRadius: 10,
                    padding: "12px 20px",
                    cursor: saving ? "not-allowed" : "pointer",
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    fontFamily: "inherit",
                    letterSpacing: "0.02em",
                    transition: "all 0.2s",
                    width: "100%",
                  }}
                >
                  {saving ? "Kaydediliyor..." : saved ? "Kaydedildi ✓" : "Hikayeyi Kaydet"}
                </button>

                {/* Date */}
                <p style={{
                  color: "rgba(255,255,255,0.18)",
                  fontSize: "0.7rem",
                  textAlign: "center",
                  margin: 0,
                  letterSpacing: "0.04em",
                }}>
                  {new Date(memory.createdAt).toLocaleDateString("tr-TR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && imgUrl && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightbox(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.95)",
              zIndex: 100,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "zoom-out",
            }}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              style={{
                position: "relative",
                width: "min(90vw, 90vh)",
                height: "min(90vw, 90vh)",
                borderRadius: 16,
                overflow: "hidden",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={imgUrl}
                alt={memory?.title || "Memory"}
                fill
                style={{ objectFit: "contain" }}
                sizes="90vw"
              />
            </motion.div>

            {/* Close lightbox */}
            <button
              onClick={() => setLightbox(false)}
              style={{
                position: "fixed",
                top: 20,
                right: 20,
                background: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: "50%",
                width: 40,
                height: 40,
                color: "#fff",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
