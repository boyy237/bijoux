import { proxyToBackend } from "@/lib/backendProxy";

export async function DELETE(request, { params }) {
  const categorySlug = encodeURIComponent(params.slug);
  const subcategorySlug = encodeURIComponent(params.subcategorySlug);
  return proxyToBackend(
    request,
    `/api/categories/${categorySlug}/subcategories/${subcategorySlug}`
  );
}
