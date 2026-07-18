const ALLOWED_CATEGORIES = [
  "landmark",
  "food",
  "nature",
  "culture",
  "shopping",
  "nightlife",
  "transport",
  "other",
];

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function normalizeItinerary(raw) {
  if (!raw || typeof raw !== "object") {
    throw new Error("The response wasn't a valid itinerary object.");
  }

  const destination = typeof raw.destination === "string" && raw.destination.trim()
    ? raw.destination.trim()
    : "Your trip";

  const summary = typeof raw.summary === "string" ? raw.summary.trim() : "";

  if (!Array.isArray(raw.days) || raw.days.length === 0) {
    throw new Error("The itinerary came back with no days in it.");
  }

  const days = raw.days.map((day, dIndex) => {
    const stopsRaw = Array.isArray(day?.stops) ? day.stops : [];
    const stops = stopsRaw
      .filter((s) => s && typeof s.name === "string" && s.name.trim())
      .map((s) => ({
        id: makeId(),
        name: s.name.trim(),
        time: typeof s.time === "string" ? s.time.trim() : "",
        duration: typeof s.duration === "string" ? s.duration.trim() : "",
        category: ALLOWED_CATEGORIES.includes(s.category) ? s.category : "other",
        description: typeof s.description === "string" ? s.description.trim() : "",
      }));

    return {
      id: makeId(),
      day: typeof day?.day === "number" ? day.day : dIndex + 1,
      title: typeof day?.title === "string" && day.title.trim() ? day.title.trim() : `Day ${dIndex + 1}`,
      stops,
    };
  });

  const nonEmptyDays = days.filter((d) => d.stops.length > 0);

  if (nonEmptyDays.length === 0) {
    throw new Error("The itinerary came back empty. Try describing your trip with a bit more detail.");
  }

  return { destination, summary, days: nonEmptyDays };
}