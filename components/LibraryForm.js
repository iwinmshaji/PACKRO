"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import Modal from "./Modal";
import ImagePicker from "./ImagePicker";
import { api } from "@/lib/client";
import { KIND_LABEL, LIBRARY_KINDS } from "@/lib/kinds";

const blank = (kind) => ({ kind: kind || "top", name: "", image: "", description: "", notes: "" });

// Add or edit an item in the global library
export default function LibraryForm({ open, onClose, onSaved, item, kind }) {
  const [form, setForm] = useState(blank(kind));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [lastOpen, setLastOpen] = useState(false);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) setForm(item ? { ...blank(item.kind), ...item } : blank(kind));
  }

  const set = (k) => (e) => {
    const v = e?.target ? e.target.value : e;
    setForm((f) => ({ ...f, [k]: v }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Give the item a name.");
    setBusy(true);
    const body = { kind: form.kind, name: form.name, image: form.image, description: form.description, notes: form.notes };
    try {
      const saved = item
        ? await api(`/api/library/${item._id}`, { method: "PUT", body })
        : await api("/api/library", { method: "POST", body });
      toast.success(item ? "Item updated" : "Saved to your library");
      onSaved(saved, !item);
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} wide title={item ? "Edit library item" : "Add to library"} eyebrow="Library">
      <form onSubmit={submit} className="grid sm:grid-cols-[1fr_1.1fr] gap-6">
        <ImagePicker tall label="Photo · optional" value={form.image} onChange={set("image")} onBusy={setUploading} />
        <div className="space-y-4">
          <label className="block">
            <span className="label">Name</span>
            <input className="field" value={form.name} maxLength={60} onChange={set("name")} placeholder="White linen shirt" />
          </label>
          <div>
            <span className="label">Section</span>
            <div className="grid grid-cols-3 gap-2">
              {LIBRARY_KINDS.map((k) => (
                <button
                  type="button"
                  key={k}
                  onClick={() => setForm((f) => ({ ...f, kind: k }))}
                  className={`rounded-xl py-2 text-sm border transition-colors ${form.kind === k ? "is-on border-transparent" : "border-line text-moon/70 hover:bg-white/10"}`}
                >
                  {KIND_LABEL[k]}
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="label">Description · optional</span>
            <textarea className="field resize-none" rows={2} maxLength={300} value={form.description} onChange={set("description")} placeholder="Colour, fabric, brand…" />
          </label>
          <label className="block">
            <span className="label">Notes · optional</span>
            <textarea className="field resize-none" rows={2} maxLength={500} value={form.notes} onChange={set("notes")} placeholder="Iron before packing" />
          </label>
        </div>
        <div className="sm:col-span-2 flex justify-end gap-3">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn" disabled={busy || uploading}>
            {busy ? "Saving…" : item ? "Save changes" : "Save to library"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
