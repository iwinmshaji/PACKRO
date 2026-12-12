"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import Modal from "./Modal";
import ImagePicker from "./ImagePicker";
import { api } from "@/lib/client";

// Create or edit a package
export default function PackageForm({ open, onClose, onSaved, pkg, nextNumber }) {
  const [form, setForm] = useState({ name: "", description: "", coverImage: "" });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [lastOpen, setLastOpen] = useState(false);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) setForm({ name: pkg?.name || "", description: pkg?.description || "", coverImage: pkg?.coverImage || "" });
  }

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Give your package a name.");
    setBusy(true);
    try {
      const saved = pkg
        ? await api(`/api/packages/${pkg._id}`, { method: "PUT", body: form })
        : await api("/api/packages", { method: "POST", body: form });
      toast.success(pkg ? "Package updated" : "Package created");
      onSaved(saved);
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const label = pkg ? `Package ${String(pkg.number).padStart(2, "0")}` : `Package ${String(nextNumber).padStart(2, "0")}`;

  return (
    <Modal open={open} onClose={onClose} title={pkg ? "Edit package" : "New package"} eyebrow={label}>
      <form onSubmit={submit} className="space-y-5">
        <label className="block">
          <span className="label">Name</span>
          <input
            className="field"
            value={form.name}
            maxLength={60}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Office week, Gym bag, Wedding guest…"
          />
        </label>
        <label className="block">
          <span className="label">Description · optional</span>
          <textarea
            className="field resize-none"
            rows={2}
            maxLength={300}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="A short note about what this package is for"
          />
        </label>
        <ImagePicker label="Cover image · optional" value={form.coverImage} onChange={(coverImage) => setForm((f) => ({ ...f, coverImage }))} onBusy={setUploading} />
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn" disabled={busy || uploading}>
            {busy ? "Saving…" : pkg ? "Save changes" : "Create package"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
