import items from "@/models/itemModel";

const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);

// Validates an outfit body against the user's wardrobe for one package.
// Returns { error } or { data }.
export async function cleanOutfit(body, userId, packageId) {
  const date = String(body.date || "");
  if (!isDay(date)) return { error: "Pick a valid date." };

  const group = (key) => [...new Set((Array.isArray(body[key]) ? body[key] : []).map(String))];
  const data = {
    date,
    topItemIds: group("topItemIds"),
    bottomItemIds: group("bottomItemIds"),
    otherItemIds: group("otherItemIds"),
    notes: String(body.notes || "").trim(),
  };

  const all = [...data.topItemIds, ...data.bottomItemIds, ...data.otherItemIds];
  if (all.length === 0) return { error: "Pick at least one item for this outfit." };

  // Every referenced item must be a wardrobe item of this package, in the matching column
  const found = await items
    .find({ _id: { $in: all }, userId, packageId, slot: { $ne: null } })
    .select("_id slot")
    .lean()
    .catch(() => null);
  if (!found) return { error: "Some selected items are invalid." };
  const slotOf = Object.fromEntries(found.map((i) => [String(i._id), i.slot]));
  const ok =
    data.topItemIds.every((i) => slotOf[i] === "top") &&
    data.bottomItemIds.every((i) => slotOf[i] === "bottom") &&
    data.otherItemIds.every((i) => slotOf[i] === "other");
  if (!ok) return { error: "Some selected items no longer exist in this wardrobe." };

  return { data };
}

export const POPULATE = ["topItemIds", "bottomItemIds", "otherItemIds"].map((path) => ({
  path,
  select: "name image",
}));
