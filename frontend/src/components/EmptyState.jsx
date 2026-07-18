export default function EmptyState() {
  return (
    <div className="state-card state-card--empty">
      <p className="state-card__emoji" aria-hidden="true">🧳</p>
      <p className="state-card__title">No trip planned yet</p>
      <p className="state-card__message">
        Describe where you want to go, for how long, and what you like -
        the AI will build you a day-by-day itinerary you can edit.
      </p>
    </div>
  );
}