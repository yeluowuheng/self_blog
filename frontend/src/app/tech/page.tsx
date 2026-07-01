import { CategoryPage, createCategoryMetadata } from "@/components/content/CategoryPage";

export const metadata = createCategoryMetadata("tech");

export default function TechPage() {
  return <CategoryPage category="tech" />;
}
