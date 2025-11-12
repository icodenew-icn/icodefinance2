// ============================================
// LancamentoService.js - CORRIGIDO
// ============================================
import supabase from "@/lib/supabaseClient";
import AuthService from "./AuthService";

class SaldoService {
  async getAll() {
    try {
      const user = await AuthService.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const { data, error } = await supabase
        .from("saldos")
        .select(`
          *,
          bancos (
            id,
            nome,
            cor
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error("Erro em SaldoService.getAll:", err);
      throw err;
    }
  }

  async create(nome_conta, banco_id, saldo_inicial = 0) {
    try {
      const user = await AuthService.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const { data, error } = await supabase
        .from("saldos")
        .insert([
          {
            nome_conta,
            banco_id,
            saldo_inicial,
            saldo_atual: saldo_inicial,
            user_id: user.id,
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error("Erro em SaldoService.create:", err);
      throw err;
    }
  }

  async update(id, updates) {
    try {
      const { data, error } = await supabase
        .from("saldos")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error("Erro em SaldoService.update:", err);
      throw err;
    }
  }

  async delete(id) {
    try {
      const { error } = await supabase
        .from("saldos")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return true;
    } catch (err) {
      console.error("Erro em SaldoService.delete:", err);
      throw err;
    }
  }
}

export default new SaldoService();