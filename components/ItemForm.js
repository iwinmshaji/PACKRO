"use client";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import toast from "react-hot-toast";
import Modal from "./Modal";
import ImagePicker from "./ImagePicker";
import { api } from "@/lib/client";

export const SLOT_LABEL = { top: "Tops", bottom: "Bottoms", other: "Others" };

const blank = (slot) => ({ name: "", image: "", description: "", notes: "", quantity: 1, slot: slot ?? null });

// Add or edit an item. `slot` is set only for wardrobe (Outfits) items.
export default function ItemForm({ open, onClose, onSaved, item, categoryId, slot, categoryName }) {
  const [form, setForm] = useState(blank(slot));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [lastOpen, setLastOpen] = useState(false);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) setForm(item ? { ...blank(item.slot), ...item } : blank(slot));
  }

  const set = (k) => (e) => {
    const v = e?.target ? e.target.value : e;
    setForm((f) => ({ ...f, [k]: v }));
  };
  const qty = (n) => setForm((f) => ({ ...f, quantity: Math.min(999, Math.max(1, Number(n) || 1)) }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Give the item a name.");
    setBusy(true);
    const body = {
      name: form.name,
      image: form.image,
      description: form.description,
      notes: form.notes,
      quantity: form.quantity,
      ...(form.slot ? { slot: form.slot } : {}),
    };
    try {
      const saved = item
        ? await api(`/api/items/${item._id}`, { method: "PUT", body })
        : await api("/api/items", { method: "POST", body: { ...body, categoryId } });
      toast.success(item ? "Item updated" : "Item added");
      onSaved(saved, !item);
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={item ? "Edit item" : "Add item"}
      eyebrow={form.slot ? `${categoryName} · ${SLOT_LABEL[form.slot]}` : categoryName}
    >
      <form onSubmit={submit} className="grid sm:grid-cols-[1fr_1.1fr] gap-6">
        <ImagePicker tall label="Photo · optional" value={form.image} onChange={set("image")} onBusy={setUploading} />
        <div className="space-y-4">
          <label className="block">
            <span className="label">Name</span>
            <input className="field" value={form.name} maxLength={60} onChange={set("name")} placeholder="White linen shirt" />
          </label>

          {form.slot && (
            <div>
              <span className="label">Column</span>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(SLOT_LABEL).map(([k, v]) => (
                  <button
                    type="button"
                    key={k}
                    onClick={() => setForm((f) => ({ ...f, slot: k }))}
                    className={`rounded-xl py-2 text-sm border transition-colors ${form.slot === k ? "is-on border-transparent" : "border-line text-moon/70 hover:bg-white/10"}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <span className="label">Quantity</span>
            <div className="flex items-center gap-2">
              <button type="button" className="icon-btn" onClick={() => qty(form.quantity - 1)} aria-label="Decrease">
                <Minus size={16} />
              </button>
              <input
                type="number"
                min={1}
                max={999}
                className="field !w-20 text-center"
                value={form.quantity}
                onChange={(e) => qty(e.target.value)}
              />
              <button type="button" className="icon-btn" onClick={() => qty(form.quantity + 1)} aria-label="Increase">
                <Plus size={16} />
              </button>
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
            {busy ? "Saving…" : item ? "Save changes" : "Add item"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
