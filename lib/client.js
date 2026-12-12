// Browser-side helpers

export async function api(url, { method = "GET", body } = {}) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && typeof window !== "undefined") {
    // full reload on purpose: drops all client state after the session ends
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/";
  }
  if (!res.ok) throw new Error(data?.message || "Something went wrong.");
  return data;
}

// Resize a picked photo in the browser so uploads are small and fast
export function compressImage(file, maxSide = 1200, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image file."));
    if (file.size > 15 * 1024 * 1024) return reject(new Error("Image is too large (max 15 MB)."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That image could not be read."));
    };
    img.src = url;
  });
}

export async function uploadImage(file) {
  const image = await compressImage(file);
  const { url } = await api("/api/upload", { method: "POST", body: { image } });
  return url;
}

// "2026-12-14" -> "Mon, 14 Dec 2026" without timezone shifts
export function formatDay(day, opts = { weekday: "short", day: "2-digit", month: "short", year: "numeric" }) {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });
}

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// "white_linen-shirt.jpg" -> "White linen shirt"; camera names like IMG_20261210_0931 get a plain fallback
export function nameFromFile(filename, fallback) {
  const base = filename.replace(/\.[^.]+$/, "").replace(/[_\-.]+/g, " ").replace(/\s+/g, " ").trim();
  if (!base || /\d{5,}/.test(base)) return fallback;
  return (base[0].toUpperCase() + base.slice(1)).slice(0, 60);
}

export const pad2 = (n) => String(n).padStart(2, "0");
