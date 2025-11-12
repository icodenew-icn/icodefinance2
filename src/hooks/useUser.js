"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import supabase from "@/lib/supabaseClient";

export function useUser() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Páginas públicas onde não precisa buscar usuário
  const isPublicPage = pathname === "/login" || pathname === "/register" || pathname === "/auth/bridge";

  async function fetchUser() {
    // Se for página pública, não busca o usuário
    if (isPublicPage) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      // ✅ Usa getSession() que não dá erro se não tiver sessão
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error("Erro ao buscar sessão:", error);
        setUser(null);
        setLoading(false);
        return;
      }

      // Se tem sessão, pega o user dela
      if (session?.user) {
        setUser(session.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error("Erro no fetchUser:", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        setUser(null);
        if (!isPublicPage) {
          router.push("/login");
        }
      } else if (event === "SIGNED_IN" && session?.user) {
        setUser(session.user);
        setLoading(false);
      } else if (event === "TOKEN_REFRESHED" && session?.user) {
        setUser(session.user);
      }
    });

    return () => subscription?.unsubscribe();
  }, []);

  return { user, loading, refreshUser: fetchUser };
}