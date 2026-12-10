import { proxyToBackend } from "@/lib/backendProxy";

export async function GET(request) {
  return proxyToBackend(request, "/api/categories");
}

export async function POST(request) {
  return proxyToBackend(request, "/api/categories");
}
