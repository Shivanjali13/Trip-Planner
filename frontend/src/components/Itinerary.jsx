import DayCard from "./DayCard.jsx";

export default function Itinerary({ itinerary, onRemoveStop, onMoveStop, onReset }) {
  const totalStops = itinerary.days.reduce((sum, d) => sum + d.stops.length, 0);

  return (
    <div className="itinerary">
      <div className="itinerary__header">
        <div>
          <h2>{itinerary.destination}</h2>
          {itinerary.summary && <p className="itinerary__summary">{itinerary.summary}</p>}
          <p className="itinerary__stats">
            {itinerary.days.length} day{itinerary.days.length !== 1 ? "s" : ""} · {totalStops} stop
            {totalStops !== 1 ? "s" : ""}
          </p>
        </div>
        <button className="trip-form__button trip-form__button--ghost" onClick={onReset}>
          🔄 Plan a new trip
        </button>
      </div>

      <div className="itinerary__days">
        {itinerary.days.map((day) => (
          <DayCard
            key={day.id}
            day={day}
            destination={itinerary.destination}
            onRemoveStop={onRemoveStop}
            onMoveStop={onMoveStop}
          />
        ))}
      </div>
    </div>
  );
}