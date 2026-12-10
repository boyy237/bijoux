import { notFound } from "next/navigation";
import { getCategories, getProduct } from "@/lib/serverApi";
import ProductForm from "@/components/ProductForm";

export default async function EditProductPage({ params }) {
  const [product, categories] = await Promise.all([getProduct(params.id), getCategories()]);
  if (!product) notFound();

  return (
    <div>
      <h1 className="section-title">Modifier le produit</h1>
      <p className="section-subtitle">{product.name}</p>
      <ProductForm product={product} categories={categories} />
    </div>
  );
}
