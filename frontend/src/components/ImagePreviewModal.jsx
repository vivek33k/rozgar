import { useEffect } from "react";

export default function ImagePreviewModal({ src, onClose }) {
  // ESC key to close
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  if (!src) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center px-4"
      style={{ zIndex: 9999, backgroundColor: "rgba(0,0,0,0.82)" }}
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center text-xl transition-colors"
        aria-label="Close preview"
      >
        ✕
      </button>

      {/* Image — stops click from bubbling to backdrop */}
      <img
        src={src}
        alt="preview"
        onClick={(e) => e.stopPropagation()}
        className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
        style={{ maxWidth: "min(480px, 92vw)" }}
      />
    </div>
  );
}