"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import supabase from "@/lib/supabaseClient";

export default function AuthBridgePage() {
  const searchParams = useSearchParams();

  useEffect(() => {
    async function syncSession() {
      const access_token = searchParams.get("access_token");
      const refresh_token = searchParams.get("refresh_token");
      const next = searchParams.get("next") || "/inicio";

      try {
        if (access_token && refresh_token) {
          await supabase.auth.setSession({ access_token, refresh_token });
        }
      } catch (e) {
        // ignore; middleware protegerá rotas e forçará novo login caso falhe
      } finally {
        window.location.replace(next);
      }
    }
    syncSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex min-h-svh items-center justify-center">
      <div className="text-sm text-muted-foreground">Finalizando login...</div>
    </div>
  );
}
