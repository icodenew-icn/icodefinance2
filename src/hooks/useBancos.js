"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import BancoService from "@/services/BancoService";
import { toast } from "sonner";

/**
 * Hook React para gerenciar os bancos do sistema
 * ✅ Sincroniza com Supabase
 * ✅ Adiciona automaticamente as logos e cores
 * ✅ Atualiza em tempo real ao trocar tema (dark/light/system)
 */
export default function useBancos() {
  const [bancos, setBancos] = useState([]);
  const [loading, setLoading] = useState(true);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    async function fetchBancos() {
      try {
        setLoading(true);
        const data = await BancoService.getAll(resolvedTheme);
        setBancos(data);
      } catch (err) {
        console.error("Erro ao buscar bancos:", err);
        toast.error("Erro ao carregar bancos.");
      } finally {
        setLoading(false);
      }
    }

    fetchBancos();
  }, [resolvedTheme]); // Atualiza ao trocar tema

  return { bancos, loading };
}
 