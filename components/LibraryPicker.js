"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import Modal from "./Modal";
import { api } from "@/lib/client";
import { KIND_LABEL, KINDS_FOR_CATEGORY } from "@/lib/kinds";

// Pick items from the global library and copy them into a package category
export default function LibraryPicker({ open, onClose, category, startKind, existing, onAdded }) {
  const kinds = KINDS_FOR_CATEGORY[category.type];
  const [lib, setLib] = useState(null);
  const [kind, setKind] = useState(kinds[0]);
  const [picked, setPicked] = useState([]);
  const [busy, setBusy] = useState(false);
  const [lastOpen, setLastOpen] = useState(false);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) {
      setPicked([]);
      setKind(startKind && kinds.includes(startKind) ? startKind : kinds[0]);
    }
  }

  useEffect(() => {
    if (!open) return;
    api(`/api/library?kinds=${kinds.join(",")}`)
      .then(setLib)
      .catch((err) => {
        toast.error(err.message);
        setLib([]);
      });
  }, [open, kinds]);

  const shown = useMemo(() => (lib || []).filter((i) => i.kind === kind), [lib, kind]);
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const add = async () => {
    setBusy(true);
    try {
      const { added, skipped } = await api("/api/items/import", {
        method: "POST",
        body: { categoryId: category._id, libraryItemIds: picked },
      });
      toast.success(`Added ${added.length} item${added.length === 1 ? "" : "s"}${skipped ? ` (${skipped} already here)` : ""}`);
      onAdded(added);
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} wide title="Add from library" eyebrow={category.name}>
      {kinds.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {kinds.map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`px-3 py-1.5 rounded-xl text-sm border transition-colors ${kind === k ? "is-on border-transparent" : "border-line text-moon/70 hover:bg-white/10"}`}
            >
              {KIND_LABEL[k]}
            </button>
          ))}
        </div>
      )}

      {lib === null ? (
        <div className="flex justify-center py-12 text-moon/50">
          <Loader2 className="animate-spin" />
        </div>
      ) : shown.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-moon/60 text-sm">No {KIND_LABEL[kind].toLowerCase()} in your library yet.</p>
          <Link href="/library" className="btn mt-4">
            Open library
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 max-h-[50dvh] overflow-y-auto scroll-thin pr-1">
          {shown.map((item) => {
            const on = picked.includes(item._id);
            const here = existing.has(item._id);
            return (
              <button
                key={item._id}
                disabled={here}
                onClick={() => toggle(item._id)}
                aria-pressed={on}
                className={`relative rounded-xl overflow-hidden border-2 text-left transition-colors ${on ? "border-lavender" : "border-white/10 hover:border-line"} ${here ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                <div className="aspect-square bg-night/60">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="w-full h-full grid place-items-center font-serif text-xl text-moon/30 bg-white/[.04]">
                      {item.name[0]}
                    </span>
                  )}
                </div>
                <div className="text-xs px-2 py-1.5 truncate bg-night/70">{item.name}</div>
                {here && <span className="absolute top-2 left-2 chip !bg-night/80 !text-moon !py-0.5 !text-xs">Added</span>}
                {on && (
                  <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-lavender text-night grid place-items-center">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex justify-between items-center gap-3 mt-6">
        <Link href="/library" className="text-sm text-moon/50 hover:text-moon">
          Manage library
        </Link>
        <div className="flex gap-3">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn" onClick={add} disabled={busy || picked.length === 0}>
            {busy ? "Adding…" : `Add ${picked.length || ""} ${picked.length === 1 ? "item" : "items"}`}
          </button>
        </div>
      </div>
    </Modal>
  );
}
