import { useState } from "react";

const EXAMPLE = "5 days in Tokyo, love street food, anime, and quiet gardens. Budget-friendly, no clubbing.";

export default function TripForm({ onSubmit, isLoading }) {
  const [text, setText] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim() || isLoading) return;
    onSubmit(text);
  }

  return (
    <form className="trip-form" onSubmit={handleSubmit}>
      <label htmlFor="trip-input" className="trip-form__label">
        Describe your trip
      </label>
      <textarea
        id="trip-input"
        className="trip-form__textarea"
        placeholder={EXAMPLE}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        disabled={isLoading}
      />
      <button
        type="submit"
        className="trip-form__button"
        disabled={isLoading || !text.trim()}
      >
        {isLoading ? "Planning..." : "✨ Plan my trip"}
      </button>
    </form>
  );
}