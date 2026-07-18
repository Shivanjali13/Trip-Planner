
export function stopImageUrl(name, destination) {
  const tag = encodeURIComponent(
    `${name}`.split(",")[0].trim().split(" ").slice(0, 2).join(",") || destination || "travel"
  );
  return `https://loremflickr.com/480/320/${tag}?lock=${hashCode(name + destination)}`;
}

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 1000;
}