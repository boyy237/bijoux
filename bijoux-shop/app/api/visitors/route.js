import { proxyToBackend } from "@/lib/backendProxy";

export async function POST(request) {
  return proxyToBackend(request, "/api/visitors");
}

export async function GET(request) {
  return proxyToBackend(request, "/api/visitors/stats");
}
