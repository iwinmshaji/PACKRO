import { Loader2 } from "lucide-react";

export function Loading({ label = "Loading…" }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-lavender">
      <Loader2 className="animate-spin" size={20} />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function Empty({ icon: Icon, title, text, action }) {
  return (
    <div className="glass rounded-3xl px-6 py-14 text-center flex flex-col items-center">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-lavender/15 text-lavender grid place-items-center mb-4">
          <Icon size={24} />
        </div>
      )}
      <h3 className="font-serif text-3xl">{title}</h3>
      {text && <p className="text-moon/60 text-sm mt-2 max-w-sm">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
