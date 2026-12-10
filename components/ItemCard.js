"use client";
import { Minus, Pencil, Plus, Trash2 } from "lucide-react";

export default function ItemCard({ item, onEdit, onDelete, onQuantity, compact = false }) {
  return (
    <article className="glass rise rounded-2xl overflow-hidden group">
      <button onClick={onEdit} className={`block w-full relative ${compact ? "aspect-[4/3]" : "aspect-square"} bg-night/50`} aria-label={`Edit ${item.name}`}>
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <span className="absolute inset-0 grid place-items-center font-serif text-6xl text-lavender/40 bg-[radial-gradient(circle_at_30%_20%,#3a2687,#140d33)]">
            {item.name[0]?.toUpperCase()}
          </span>
        )}
        {item.quantity > 1 && (
          <span className="absolute top-2.5 left-2.5 chip !bg-night/70 !text-moon !py-0.5">×{item.quantity}</span>
        )}
      </button>
      <div className="p-3.5">
        <h4 className="font-medium leading-snug truncate" title={item.name}>{item.name}</h4>
        {item.description && <p className="text-xs text-moon/55 mt-0.5 line-clamp-2">{item.description}</p>}
        {item.notes && !compact && <p className="text-xs text-lantern/80 mt-1 line-clamp-1">✎ {item.notes}</p>}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-1">
            <button className="icon-btn !w-7 !h-7" onClick={() => onQuantity(item.quantity - 1)} disabled={item.quantity <= 1} aria-label="Decrease quantity">
              <Minus size={13} />
            </button>
            <span className="w-7 text-center text-sm tabular-nums">{item.quantity}</span>
            <button className="icon-btn !w-7 !h-7" onClick={() => onQuantity(item.quantity + 1)} aria-label="Increase quantity">
              <Plus size={13} />
            </button>
          </div>
          <div className="flex gap-1">
            <button className="icon-btn !w-7 !h-7" onClick={onEdit} aria-label={`Edit ${item.name}`}>
              <Pencil size={13} />
            </button>
            <button className="icon-btn !w-7 !h-7 hover:!text-lantern" onClick={onDelete} aria-label={`Delete ${item.name}`}>
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
