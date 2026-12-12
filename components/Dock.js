"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Briefcase, Library, LogOut, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/client";

const NAV = [
  { href: "/packages", label: "Packages", icon: Briefcase },
  { href: "/library", label: "Library", icon: Library },
];

// Desktop: sidebar. Mobile: sticky top bar.
export default function Dock({ username }) {
  const router = useRouter();
  const path = usePathname();
  const onDashboard = path === "/packages";

  const logout = async () => {
    try {
      await api("/api/session", { method: "DELETE" });
      router.replace("/");
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const newPackage = () => {
    if (onDashboard) window.dispatchEvent(new Event("packo:new-package"));
    else router.push("/packages?new=1");
  };

  const initial = username[0]?.toUpperCase();

  return (
    <>
      {/* desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 flex-col bg-[#090b11]/95 border-r border-line px-3 py-5 z-40">
        <Link href="/packages" className="mark text-xl px-3 mb-8" aria-label="PACKO home">
          PACK<span className="moon" />
        </Link>
        <nav className="flex flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const on = path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 h-9 px-3 rounded-lg text-sm transition-colors ${on ? "is-on" : "text-moon/60 hover:text-moon hover:bg-white/[.04]"}`}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
          <button onClick={newPackage} className="flex items-center gap-3 h-9 px-3 rounded-lg text-sm text-moon/60 hover:text-moon hover:bg-white/[.04] transition-colors">
            <Plus size={16} />
            New package
          </button>
        </nav>
        <div className="mt-auto flex items-center gap-3 px-3 pt-4 border-t border-line">
          <div className="w-8 h-8 rounded-lg bg-white/[.06] text-moon/70 grid place-items-center text-sm font-medium">{initial}</div>
          <span className="text-sm text-moon/70 truncate flex-1">{username}</span>
          <button title="Log out" onClick={logout} className="icon-btn !w-8 !h-8" aria-label="Log out">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* mobile: one sticky bar at the top (the bottom edge is taken by Netlify's badge) */}
      <header className="lg:hidden sticky top-0 z-40 -mt-px bg-[#090b11]/95 border-b border-line">
        <div className="flex items-center justify-between px-4 h-14">
          <Link href="/packages" className="mark text-lg" aria-label="PACKO home">
            PACK<span className="moon" />
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-sm text-moon/60 max-w-[120px] truncate">{username}</span>
            <button onClick={logout} className="icon-btn" aria-label="Log out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
        <nav className="flex gap-1 px-2 pb-2">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 h-9 px-3 rounded-lg text-sm ${path.startsWith(href) ? "is-on" : "text-moon/60"}`}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
          <button onClick={newPackage} className="flex items-center gap-2 h-9 px-3 rounded-lg text-sm text-moon/60 ml-auto" aria-label="New package">
            <Plus size={16} />
            New
          </button>
        </nav>
      </header>
    </>
  );
}
