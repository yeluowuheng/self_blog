import { CategoryPage, createCategoryMetadata } from "@/components/content/CategoryPage";

export const metadata = createCategoryMetadata("tech");

export const dynamic = "force-dynamic";

export default function TechPage() {
  return <CategoryPage category="tech" />;
}
