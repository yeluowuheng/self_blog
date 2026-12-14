import { CategoryPage, createCategoryMetadata } from "@/components/content/CategoryPage";

export const metadata = createCategoryMetadata("life");

export const dynamic = "force-dynamic";

export default function LifePage() {
  return <CategoryPage category="life" />;
}
