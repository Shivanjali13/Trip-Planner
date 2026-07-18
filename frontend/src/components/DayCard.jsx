// import { useState } from "react";
// import { metaFor } from "../utils/categoryMeta.js";
// import { stopImageUrl } from "../utils/images.js";

// export default function StopCard({
//   stop,
//   destination,
//   isFirst,
//   isLast,
//   onRemove,
//   onMoveUp,
//   onMoveDown,
// }) {
//   const [expanded, setExpanded] = useState(false);
//   const [imgError, setImgError] = useState(false);
//   const meta = metaFor(stop?.category);

//   return (
//     <div className="stop-card" style={{ "--stop-color": meta.color }}>
//       <div className="stop-card__media">
//         {!imgError ? (
//           <img
//             src={stopImageUrl(stop?.name, destination)}
//             alt={stop?.name}
//             loading="lazy"
//             onError={() => setImgError(true)}
//           />
//         ) : (
//           <div className="stop-card__media-fallback">{meta.emoji}</div>
//         )}
//         <span className="stop-card__badge">{meta.emoji} {stop?.category}</span>
//       </div>

//       <div className="stop-card__body">
//         <div className="stop-card__header" onClick={() => setExpanded((v) => !v)}>
//           <div>
//             <p className="stop-card__name">{stop?.name}</p>
//             <p className="stop-card__meta">
//               {stop?.time && <span>🕐 {stop?.time}</span>}
//               {stop?.duration && <span> · ⏱ {stop?.duration}</span>}
//             </p>
//           </div>
//           <button
//             className="stop-card__expand-btn"
//             aria-label={expanded ? "Collapse details" : "Expand details"}
//             onClick={(e) => {
//               e.stopPropagation();
//               setExpanded((v) => !v);
//             }}
//           >
//             {expanded ? "▲" : "▼"}
//           </button>
//         </div>

//         {expanded && stop?.description && (
//           <p className="stop-card__description">{stop?.description}</p>
//         )}

//         <div className="stop-card__controls">
//           <button
//             className="icon-btn"
//             title="Move up"
//             aria-label="Move stop up"
//             disabled={isFirst}
//             onClick={onMoveUp}
//           >
//             ↑
//           </button>
//           <button
//             className="icon-btn"
//             title="Move down"
//             aria-label="Move stop down"
//             disabled={isLast}
//             onClick={onMoveDown}
//           >
//             ↓
//           </button>
//           <button
//             className="icon-btn icon-btn--danger"
//             title="Remove stop"
//             aria-label="Remove stop"
//             onClick={onRemove}
//           >
//             ✕
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

import StopCard from "./StopCard.jsx";

export default function DayCard({ day, destination, onRemoveStop, onMoveStop }) {
  return (
    <section className="day-card">
      <header className="day-card__header">
        <span className="day-card__day-pill">Day {day.day}</span>
        <h3>{day.title}</h3>
      </header>

      {day.stops.length === 0 ? (
        <p className="day-card__empty">All stops removed for this day. Add some back by re-planning.</p>
      ) : (
        <div className="day-card__stops">
          {day.stops.map((stop, index) => (
            <StopCard
              key={stop.id}
              stop={stop}
              destination={destination}
              isFirst={index === 0}
              isLast={index === day.stops.length - 1}
              onRemove={() => onRemoveStop(day.id, stop.id)}
              onMoveUp={() => onMoveStop(day.id, stop.id, -1)}
              onMoveDown={() => onMoveStop(day.id, stop.id, 1)}
            />
          ))}
        </div>
      )}
    </section>
  );
}