import supabase from "@/lib/supabaseClient";
import AuthService from "./AuthService";

class LancamentoService {
  async getAll() {
    const user = await AuthService.getUser();
    if (!user) throw new Error("Usuário não autenticado");

    const { data, error } = await supabase
      .from("lancamentos")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async create({ saldo_id, categoria_id, tipo, valor, descricao }) {
    const user = await AuthService.getUser();
    if (!user) throw new Error("Usuário não autenticado");

    const { data, error } = await supabase
      .from("lancamentos")
      .insert([
        {
          saldo_id,
          categoria_id,
          tipo,
          valor,
          descricao,
          user_id: user.id,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Método auxiliar para integração com Devedores
  async createFromDevedor({ saldo_id, categoria_id, valor, nomeDevedor, parcelaNumero }) {
    return this.create({
      saldo_id,
      categoria_id,
      tipo: "entrada",
      valor,
      descricao: `Pagamento da parcela ${parcelaNumero} - ${nomeDevedor}`,
    });
  }

  async update(id, updates) {
    const { data, error } = await supabase
      .from("lancamentos")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async delete(id) {
    const { error } = await supabase.from("lancamentos").delete().eq("id", id);
    if (error) throw error;
    return true;
  }
}

export default new LancamentoService();
