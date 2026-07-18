import { useTripPlanner } from "./hooks/useTripPlanner.js";
import TripForm from "./components/TripForm.jsx";
import LoadingState from "./components/LoadingState.jsx";
import ErrorState from "./components/ErrorState.jsx";
import EmptyState from "./components/EmptyState.jsx";
import Itinerary from "./components/Itinerary.jsx";
import "./App.css";

export default function App() {
  const { status, itinerary, errorMessage, planTrip, retry, reset, setItinerary } = useTripPlanner();

  function handleRemoveStop(dayId, stopId) {
    setItinerary((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        days: prev.days.map((d) =>
          d.id === dayId ? { ...d, stops: d.stops.filter((s) => s.id !== stopId) } : d
        ),
      };
    });
  }

  function handleMoveStop(dayId, stopId, direction) {
    setItinerary((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        days: prev.days.map((d) => {
          if (d.id !== dayId) return d;
          const index = d.stops.findIndex((s) => s.id === stopId);
          const newIndex = index + direction;
          if (index === -1 || newIndex < 0 || newIndex >= d.stops.length) return d;
          const newStops = [...d.stops];
          [newStops[index], newStops[newIndex]] = [newStops[newIndex], newStops[index]];
          return { ...d, stops: newStops };
        }),
      };
    });
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>🌍 AI Trip Planner</h1>
        <p>Tell it about your trip. Get a real, editable itinerary - not a chat log.</p>
      </header>

      <main className="app__main">
        <TripForm onSubmit={planTrip} isLoading={status === "loading"} />

        <div className="app__results">
          {status === "idle" && <EmptyState />}
          {status === "loading" && <LoadingState />}
          {status === "error" && <ErrorState message={errorMessage} onRetry={retry} />}
          {status === "success" && itinerary && (
            <Itinerary
              itinerary={itinerary}
              onRemoveStop={handleRemoveStop}
              onMoveStop={handleMoveStop}
              onReset={reset}
            />
          )}
        </div>
      </main>

      <footer className="app__footer">
        <p>Built for a frontend internship project · Powered by Groq</p>
      </footer>
    </div>
  );
}