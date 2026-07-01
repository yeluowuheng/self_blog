import { CategoryPage, createCategoryMetadata } from "@/components/content/CategoryPage";

export const metadata = createCategoryMetadata("life");

export default function LifePage() {
  return <CategoryPage category="life" />;
}
