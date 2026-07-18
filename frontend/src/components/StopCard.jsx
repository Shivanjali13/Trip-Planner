import { useState } from "react";
import { metaFor } from "../utils/categoryMeta.js";
import { stopGradient } from "../utils/images.js";

export default function StopCard({
  stop,
  isFirst,
  isLast,
  onRemove,
  onMoveUp,
  onMoveDown,
}) {
  const [expanded, setExpanded] = useState(false);

  const meta = metaFor(stop.category);

  return (
    <div className="stop-card" style={{ "--stop-color": meta.color }}>
      <div className="stop-card__media" style={{ background: stopGradient(stop.name) }}>
       <span className="stop-card __ badge">
         {meta.emoji} {stop.category}
       </span>
       <span className="stop-card_big-emoji" aria-hidden="true">{meta.emoji}</span>

        
<div className="stop-card_overlay">
  <p className="stop-card __ name">{stop.name}</p>
<p className="stop-card meta">
{stop.time && <span>@ {stop.time}</span>}
{stop.duration && <span> . {stop.duration}</span>}
</p>
</div>

</div>

<div className="stop-card __ body">

  <button

className="stop-card __ expand-row"
onClick={()=>setExpanded((v)=>!v)}
aria-expanded={expanded}
>
<span>{expanded ? "Hide details" : "Show details"}</span>
<span aria-hidden="true">{expanded ? "▲" : "▼"}</span>
</button>

{expanded && (
<p className="stop-card __ description">
{stop.description || "No extra details for this stop."}
</p>
)}
<div className="stop-card __ controls">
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

className="icon-btn--danger"
title="Remove stop"
aria-label="Remove stop"
onClick={onRemove}
>
x

</button>

</div>

</div>
</div>
);
}

