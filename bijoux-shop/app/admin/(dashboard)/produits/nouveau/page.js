import ProductForm from "@/components/ProductForm";
import { getCategories } from "@/lib/serverApi";

export default async function NewProductPage() {
  const categories = await getCategories();

  return (
    <div>
      <h1 className="section-title">Ajouter un produit</h1>
      <p className="section-subtitle">Importez une photo depuis votre téléphone ou votre ordinateur.</p>
      <ProductForm categories={categories} />
    </div>
  );
}
