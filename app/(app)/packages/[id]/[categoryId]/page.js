import CategoryWorkspace from "@/components/CategoryWorkspace";

export default async function CategoryPage({ params }) {
  const { id, categoryId } = await params;
  return <CategoryWorkspace id={id} categoryId={categoryId} />;
}
