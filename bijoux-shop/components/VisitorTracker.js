"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

let trackingRequest;

export default function VisitorTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;

    if (!trackingRequest) {
      trackingRequest = fetch("/api/visitors", { method: "POST" }).then((response) => {
        if (!response.ok) {
          throw new Error(`Le suivi des visiteurs a échoué (HTTP ${response.status}).`);
        }
      });
      trackingRequest.catch((error) => {
        console.error(error);
        trackingRequest = null;
      });
    }
  }, [pathname]);

  return null;
}
