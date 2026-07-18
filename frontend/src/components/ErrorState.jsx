export default function ErrorState({ message, onRetry }) {
  return (
    <div className="state-card state-card--error">
      <p className="state-card__emoji" aria-hidden="true">⚠️</p>
      <p className="state-card__title">Couldn't build your itinerary</p>
      <p className="state-card__message">{message}</p>
      <button className="trip-form__button" onClick={onRetry}>
        🔁 Try again
      </button>
    </div>
  );
}