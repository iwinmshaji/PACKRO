import { Loader2 } from "lucide-react";

export function Loading({ label = "Loading…" }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-moon/50">
      <Loader2 className="animate-spin" size={16} />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function Empty({ icon: Icon, title, text, action }) {
  return (
    <div className="surface rounded-2xl px-6 py-12 text-center flex flex-col items-center">
      {Icon && (
        <div className="w-10 h-10 rounded-xl bg-white/[.04] border border-line text-moon/50 grid place-items-center mb-4">
          <Icon size={18} strokeWidth={1.5} />
        </div>
      )}
      <h3 className="font-serif text-xl">{title}</h3>
      {text && <p className="text-moon/50 text-sm mt-1 max-w-sm">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
