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