import { CategoryPage, createCategoryMetadata } from "@/components/content/CategoryPage";

export const metadata = createCategoryMetadata("gaming");

export default function GamingPage() {
  return <CategoryPage category="gaming" />;
}
