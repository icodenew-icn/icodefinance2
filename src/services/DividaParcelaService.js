import supabase from "@/lib/supabaseClient";
import AuthService from "./AuthService";

class DividaParcelaService {
  async listByDivida(divida_id) {
    const user = await AuthService.getUser();
    if (!user) throw new Error("Usuário não autenticado");
    const { data, error } = await supabase
      .from("divida_parcelas")
      .select("*")
      .eq("user_id", user.id)
      .eq("divida_id", divida_id)
      .order("numero", { ascending: true });
    if (error) throw error;
    return data || [];
  }

  async markPaid(parcelaId, saldo_id) {
    const user = await AuthService.getUser();
    if (!user) throw new Error("Usuário não autenticado");
    if (!saldo_id) throw new Error("Selecione a conta (saldo_id)");

    const { data, error } = await supabase
      .from("divida_parcelas")
      .update({ pago: true, saldo_id })
      .eq("id", parcelaId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async unmarkPaid(parcelaId) {
    const user = await AuthService.getUser();
    if (!user) throw new Error("Usuário não autenticado");

    const { data, error } = await supabase
      .from("divida_parcelas")
      .update({ pago: false })
      .eq("id", parcelaId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async update(parcelaId, updates) {
    const { data, error } = await supabase
      .from("divida_parcelas")
      .update(updates)
      .eq("id", parcelaId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async delete(parcelaId) {
    const { error } = await supabase
      .from("divida_parcelas")
      .delete()
      .eq("id", parcelaId);
    if (error) throw error;
    return true;
  }
}

export default new DividaParcelaService();
