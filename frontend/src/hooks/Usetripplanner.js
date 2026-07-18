import { useCallback, useRef, useState } from "react";
import { normalizeItinerary } from "../utils/validateItinerary.js";


export function useTripPlanner() {
  const [status, setStatus] = useState("idle");
  const [itinerary, setItinerary] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [lastPrompt, setLastPrompt] = useState("");

  
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef(null);

  const planTrip = useCallback(async (prompt) => {
    const trimmed = (prompt || "").trim();
    if (!trimmed) {
      setStatus("error");
      setErrorMessage("Please describe your trip first.");
      return;
    }

   
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const thisRequestId = ++requestIdRef.current;

    setLastPrompt(trimmed);
    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch("/api/plan-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed }),
        signal: controller.signal,
      });

      let body;
      try {
        body = await res.json();
      } catch {
        throw new Error("Server sent back something that wasn't JSON.");
      }

      
      if (thisRequestId !== requestIdRef.current) return;

      if (!res.ok) {
        throw new Error(body?.message || "Something went wrong generating your itinerary.");
      }

      const normalized = normalizeItinerary(body);

      if (thisRequestId !== requestIdRef.current) return;
      setItinerary(normalized);
      setStatus("success");
    } catch (err) {
      if (thisRequestId !== requestIdRef.current) return; // stale, ignore
      if (err.name === "AbortError") return; // we cancelled it ourselves, not a user-facing error
      setStatus("error");
      setErrorMessage(err.message || "Unexpected error. Please try again.");
    }
  }, []);

  const retry = useCallback(() => {
    if (lastPrompt) planTrip(lastPrompt);
  }, [lastPrompt, planTrip]);

  const reset = useCallback(() => {
    requestIdRef.current++; // invalidate anything in flight
    if (abortControllerRef.current) abortControllerRef.current.abort();
    setStatus("idle");
    setItinerary(null);
    setErrorMessage("");
    setLastPrompt("");
  }, []);

  return { status, itinerary, errorMessage, planTrip, retry, reset, setItinerary };
}