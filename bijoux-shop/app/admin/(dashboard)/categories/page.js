import CategoriesManager from "@/components/CategoriesManager";
import { getCategories } from "@/lib/serverApi";

export default async function AdminCategoriesPage() {
  const categories = await getCategories();

  return (
    <div>
      <h1 className="section-title">Catégories</h1>
      <p className="section-subtitle">Gérez les catégories affichées dans la boutique.</p>
      <CategoriesManager initialCategories={categories} />
    </div>
  );
}
