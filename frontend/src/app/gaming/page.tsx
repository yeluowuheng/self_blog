import { CategoryPage, createCategoryMetadata } from "@/components/content/CategoryPage";

export const metadata = createCategoryMetadata("gaming");

export const dynamic = "force-dynamic";

export default function GamingPage() {
  return <CategoryPage category="gaming" />;
}
