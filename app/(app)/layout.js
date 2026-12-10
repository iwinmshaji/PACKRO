import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import Dock from "@/components/Dock";

export default async function AppLayout({ children }) {
  const user = await getUser().catch(() => null);
  if (!user) redirect("/");

  return (
    <div className="app-ui">
      <div className="bg-veil" style={{ background: "rgba(11,13,20,.9)" }} />
      <Dock username={user.username} />
      <main className="rise min-h-dvh lg:pl-[272px] px-4 sm:px-6 lg:pr-8 pt-4 lg:pt-8 pb-24 lg:pb-12">{children}</main>
    </div>
  );
}
