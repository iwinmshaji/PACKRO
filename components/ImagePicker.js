"use client";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import toast from "react-hot-toast";
import { uploadImage } from "@/lib/client";

// Picks a photo from the device, uploads it, and hands back the stored URL
export default function ImagePicker({ value, onChange, onBusy, label = "Image", tall = false }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    onBusy?.(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
      onBusy?.(false);
    }
  };

  return (
    <div>
      <span className="label">{label}</span>
      <div
        className={`relative w-full ${tall ? "aspect-[4/3]" : "aspect-[16/9]"} rounded-2xl overflow-hidden border border-dashed border-lavender/40 bg-night/40`}
      >
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <button
              type="button"
              className="icon-btn absolute top-3 right-3 bg-night/70"
              onClick={() => onChange("")}
              aria-label="Remove image"
            >
              <X size={16} />
            </button>
          </>
        ) : null}
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          className={`absolute ${value ? "left-3 bottom-3 btn-ghost bg-night/70 !py-2" : "inset-0 flex flex-col items-center justify-center gap-2 text-lavender hover:bg-white/5"} transition`}
        >
          {busy ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={value ? 16 : 26} />}
          <span className="text-sm">{busy ? "Uploading…" : value ? "Change" : "Upload from device"}</span>
        </button>
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={pick} />
    </div>
  );
}
