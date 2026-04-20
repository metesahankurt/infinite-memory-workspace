"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createMemory } from "@/lib/strapi";
import type { Memory } from "@/lib/strapi";
import Image from "next/image";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: (memory: Memory) => void;
}

export default function ImageUploadModal({ open, onClose, onCreated }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith("image/")) handleFile(f);
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      // Random position in universe space (spread across a large area)
      const spread = 1200;
      const posX = (Math.random() - 0.5) * spread;
      const posY = (Math.random() - 0.5) * spread;

      const fd = new FormData();
      fd.append("image", file);
      fd.append("title", title);
      fd.append("positionX", String(posX));
      fd.append("positionY", String(posY));

      const memory = await createMemory(fd);
      onCreated(memory);
      handleClose();
    } catch (err) {
      console.error(err);
      alert("Yükleme başarısız. Strapi çalışıyor mu?");
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setPreview(null);
    setFile(null);
    setTitle("");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.7)",
              zIndex: 30,
            }}
          />

          <motion.div
            key="modal"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "min(480px, 92vw)",
              background: "rgba(12, 10, 25, 0.97)",
              backdropFilter: "blur(24px)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 16,
              padding: 28,
              zIndex: 40,
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h2 style={{ color: "#f3f4f6", fontSize: "1.1rem", fontWeight: 600, margin: 0 }}>
                Evrenine Yeni Bir An Ekle
              </h2>
              <button
                onClick={handleClose}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "rgba(255,255,255,0.4)",
                  cursor: "pointer",
                  fontSize: "1.1rem",
                }}
              >
                ✕
              </button>
            </div>

            {/* Drop zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current?.click()}
              style={{
                border: `2px dashed ${dragOver ? "rgba(150,100,255,0.8)" : "rgba(255,255,255,0.15)"}`,
                borderRadius: 12,
                height: 180,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                position: "relative",
                overflow: "hidden",
                transition: "border 0.2s",
                background: dragOver ? "rgba(150,100,255,0.05)" : "transparent",
              }}
            >
              {preview ? (
                <Image
                  src={preview}
                  alt="Preview"
                  fill
                  style={{ objectFit: "cover", borderRadius: 10 }}
                  sizes="480px"
                />
              ) : (
                <div style={{ textAlign: "center", color: "rgba(255,255,255,0.35)" }}>
                  <div style={{ fontSize: "2rem", marginBottom: 8 }}>✦</div>
                  <p style={{ margin: 0, fontSize: "0.85rem" }}>
                    Görseli sürükle bırak veya tıkla
                  </p>
                </div>
              )}
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />

            {/* Title */}
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Bu ana bir başlık ver (opsiyonel)"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 8,
                color: "#f3f4f6",
                fontSize: "0.9rem",
                outline: "none",
                padding: "10px 14px",
              }}
            />

            {/* Upload button */}
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              style={{
                background:
                  !file || uploading
                    ? "rgba(255,255,255,0.05)"
                    : "linear-gradient(135deg, rgba(100,60,220,0.7), rgba(180,80,220,0.7))",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 8,
                color: !file || uploading ? "rgba(255,255,255,0.3)" : "#f3f4f6",
                cursor: !file || uploading ? "not-allowed" : "pointer",
                fontSize: "0.95rem",
                fontWeight: 600,
                padding: "12px 20px",
                transition: "all 0.2s",
              }}
            >
              {uploading ? "Evrene Yerleştiriliyor..." : "Evrenime Ekle ✦"}
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
