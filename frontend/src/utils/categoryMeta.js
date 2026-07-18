export const CATEGORY_META = {
  landmark: { emoji: "🗼", color: "#FF6B6B" },
  food: { emoji: "🍜", color: "#FFB100" },
  nature: { emoji: "🌿", color: "#3FBF63" },
  culture: { emoji: "🎭", color: "#9B5DE5" },
  shopping: { emoji: "🛍️", color: "#4D96FF" },
  nightlife: { emoji: "🌃", color: "#FF6FB5" },
  transport: { emoji: "🚗", color: "#5C6773" },
  other: { emoji: "📍", color: "#FF9F45" },
};

export function metaFor(category) {
  return CATEGORY_META[category] || CATEGORY_META.other;
}