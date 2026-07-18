# AI Trip Planner

A small React app that takes a free-form description of a trip, sends it to an
LLM (Groq), and turns the structured JSON response into an interactive,
editable day-by-day itinerary.You can expand stops for
details, remove stops you don't want, and reorder stops within a day.

# Tech Stack

- **Frontend:** React 18 (hooks, functional components) + Vite
- **Backend:** Node + Express (tiny proxy server so the Groq API key never
  reaches the browser)
- **AI:** Groq API (`llama-3.3-70b-versatile`), called with
  `response_format: { type: "json_object" }` for structured JSON output
- **Images:** Unsplash API used to add images of the places to visit.

## Folder structure

```
trip-planner/
├── backend/
│   ├── server.js          # Express server, calls Groq, validates/repairs output
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── index.html
    ├── vite.config.js       # proxies /api -> http://localhost:3001
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── App.css
        ├── index.css
        ├── components/
        │   ├── TripForm.jsx
        │   ├── Itinerary.jsx
        │   ├── DayCard.jsx
        │   ├── StopCard.jsx
        │   ├── LoadingState.jsx
        │   ├── ErrorState.jsx
        │   └── EmptyState.jsx
        ├── hooks/
        │   └── useTripPlanner.js   # fetch + abort/race-condition handling
        └── utils/
            ├── validateItinerary.js  # client-side shape validation/normalization
            ├── categoryMeta.js
            └── images.js
```

## Setup (Git Bash)

### 1. Get a Groq API key
Go to https://console.groq.com/keys, create a free key.

### 2. Backend

```bash
cd trip-planner/backend
npm install
cp .env.example .env
```

Open `.env` and paste your key:

```
GROQ_API_KEY=gsk_your_real_key_here
PORT=3001
```

Start it:

```bash
npm run dev
```

You should see `Trip planner backend running on http://localhost:3001`.
Leave this terminal running.

### 3. Frontend (in a second Git Bash window)

```bash
cd trip-planner/frontend
npm install
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`). The Vite dev
server proxies `/api/*` requests to the backend on port 3001, so the frontend
never needs to know the backend URL or the API key.

### 4. Try it
Type something like:

> 4 days in Jaipur, love palaces and forts. Want to enjoy delicious and authentic food. Traveling with a partner, mid-budget.

Wait for the itinerary, then try expanding a stop, removing one, and using
the ↑ / ↓ buttons to reorder stops within a day.

## Failure handling 

- **Malformed/wrong-shape JSON:** caught by `extractJson` + `validateShape`
  on the backend; triggers one automatic repair attempt, if still fails then clean error.
- **Empty itinerary (valid JSON, no usable days/stops):** caught by
  `normalizeItinerary` on the frontend, shown as an error with a retry
  button instead of rendering a blank page.
- **Slow/hanging requests:** backend aborts the Groq call after 25s and
  returns a `504 timeout` the frontend displays as a normal error state.
- **Failed requests (network/HTTP errors):** shown as an error card with a
  "Try again" button that resubmits the same prompt.
- **Stale responses / race conditions:** `useTripPlanner.js` tracks a
  request ID and cancels the previous request's `AbortController` whenever
  a new one is submitted. If an older request's response arrives after a
  newer one was started, it's discarded rather than overwriting the current
  itinerary.
- **No crashes:** all `fetch`/`JSON.parse` calls are wrapped in try/catch on
  both backend and frontend; nothing renders raw model text directly.

## Known limitations

- Groq's model lineup changes over time - if `llama-3.3-70b-versatile`
  stops working, swap the `MODEL` constant in `backend/server.js` for
  whatever current and latest model the Groq console shows.
- Reordering is up/down buttons rather than drag-and-drop(will be improved) chosen
  currently for reliable mobilesupport.
- No persistence - refreshing the page clears the current itinerary (state
  lives in React only, no localStorage/database).
- No streaming - the full JSON is generated then returned in one shot,
  simpler than streaming partial structured output.
- Only one repair attempt is made server-side before giving up.

## AI usage

This project used AI in two ways:
 ### 1.  AI as Development Assistant
        -> Brainstorm application architecture and UI ideas.
        -> Identify edge cases and optimize error handling.
        -> Speed up development while maintaining clean, maintainable code.
    Implementation, integration, testing, and final design decisions were completed with full understanding.
 ### 2. AI in the application
        -> The application integrates the Groq API to generate personalized travel itineraries based on user preferences, including destinations, trip duration, interests, and budget.

## Time spent
Approximately 6 hours.