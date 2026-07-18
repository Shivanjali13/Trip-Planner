const GRADIENTS = [
  ["#FF6B6B", "#FFD93D"],
  ["#4D96FF", "#9B5DE5"],
  ["#3FBF63", "#00C2A8"],
  ["#FF6FB5", "#FF9F45"],
  ["#764BA2", "#667EEA"],
  ["#F093FB", "#F5576C"],
];

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function stopGradient(name) {
  const pair = GRADIENTS[hashCode(name || "trip") % GRADIENTS.length];
  return `linear-gradient(135deg, ${pair[0]}, ${pair[1]})`;
}

const imageCache = new Map();
const inFlight = new Map();

export function fetchStopImage(query) {
  const key=query.trim().toLowerCase();
  if (imageCache.has(key)) return 
Promise.resolve(imageCache.get(key));
  if (inFlight.has(key)) return inFlight.get(key);

  const promise = fetch(`/api/image?q=${encodeURIComponent(key)}`)
    .then((res) => res.json())
    .then((data) => {
      const url = data?.url || null;
      imageCache.set(key, url);
      return url;
    })
    .catch(() => {
      imageCache.set(key, null); // don't hammer a failing endpoint on remount
      return null;
    })
    .finally(() => inFlight.delete(key));

  inFlight.set(key, promise);
  return promise;
}
