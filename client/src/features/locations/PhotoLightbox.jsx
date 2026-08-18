import { X } from 'lucide-react';

export default function PhotoLightbox({ src, caption, onClose }) {
  return (
    <div
      className="lightbox-backdrop"
      onClick={onClose}
      role="dialog"
      aria-label={`Photo of ${caption}`}
    >
      <button
        className="lightbox-close"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        aria-label="Close photo"
      >
        <X size={22} />
      </button>

      <img
        src={src}
        alt={caption}
        className="lightbox-image"
        onClick={(e) => e.stopPropagation()}
        onError={(e) => { e.target.alt = 'Photo unavailable'; }}
      />

      <p className="lightbox-caption">{caption}</p>
    </div>
  );
}
