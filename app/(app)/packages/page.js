import { getUser } from "@/lib/auth";
import Dashboard from "@/components/Dashboard";

export default async function PackagesPage() {
  const user = await getUser();
  return <Dashboard username={user?.username || ""} />;
}
