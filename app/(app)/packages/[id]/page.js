import PackageOverview from "@/components/PackageOverview";

export default async function PackagePage({ params }) {
  const { id } = await params;
  return <PackageOverview id={id} />;
}
