import { useEffect, useState } from "react";
import { metaFor } from "../utils/categoryMeta.js";
import { stopGradient, fetchStopImage } from "../utils/images.js";

export default function StopCard({
  stop,
  destination,
  isFirst,
  isLast,
  onRemove,
  onMoveUp,
  onMoveDown,
}) {
  const [expanded, setExpanded] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const meta = metaFor(stop.category);

  useEffect(() => {
    let cancelled = false;
    fetchStopImage(`${stop.name} ${destination}`).then((url) => {
      if (!cancelled) setImageUrl(url);
    });
    return () => {
      cancelled = true; // avoid setState after this card has unmounted/reordered away
    };
  }, [stop.name, destination]);

  return (
    <div className="stop-card" style={{ "--stop-color": meta.color }}>
      <div
        className="stop-card__media"
        style={imageUrl ? undefined : { background: stopGradient(stop.name) }}
      >
        {imageUrl && (
          <img src={imageUrl} alt={stop.name} loading="lazy" className="stop-card__photo" />
        )}
        {!imageUrl && (
          <span className="stop-card__big-emoji" aria-hidden="true">{meta.emoji}</span>
        )}

        <span className="stop-card__badge">
          {meta.emoji} {stop.category}
        </span>

        {/* Name/time/duration are rendered directly on the image as a solid
            scrim overlay so they're always legible, whether it's a real
            photo or the gradient fallback underneath. */}
        <div className="stop-card__overlay">
          <p className="stop-card__name">{stop.name}</p>
          <p className="stop-card__meta">
            {stop.time && <span>🕐 {stop.time}</span>}
            {stop.duration && <span> · ⏱ {stop.duration}</span>}
          </p>
        </div>
      </div>

      <div className="stop-card__body">
        <button
          className="stop-card__expand-row"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
        >
          <span>{expanded ? "Hide details" : "Show details"}</span>
          <span aria-hidden="true">{expanded ? "▲" : "▼"}</span>
        </button>

        {expanded && (
          <p className="stop-card__description">
            {stop.description || "No extra details for this stop."}
          </p>
        )}

        <div className="stop-card__controls">
          <button
            className="icon-btn"
            title="Move up"
            aria-label="Move stop up"
            disabled={isFirst}
            onClick={onMoveUp}
          >
            ↑
          </button>
          <button
            className="icon-btn"
            title="Move down"
            aria-label="Move stop down"
            disabled={isLast}
            onClick={onMoveDown}
          >
            ↓
          </button>
          <button
            className="icon-btn icon-btn--danger"
            title="Remove stop"
            aria-label="Remove stop"
            onClick={onRemove}
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
