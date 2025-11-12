import supabase from "@/lib/supabaseClient";
import AuthService from "./AuthService";

class DividaService {
  async getAll() {
    const user = await AuthService.getUser();
    if (!user) throw new Error("Usuário não autenticado");
    const { data, error } = await supabase
      .from("dividas")
      .select("*")
      .eq("user_id", user.id)
      .order("data_criacao", { ascending: false });
    if (error) throw error;
    return data || [];
  }

  async getById(id) {
    const user = await AuthService.getUser();
    if (!user) throw new Error("Usuário não autenticado");
    const { data, error } = await supabase
      .from("dividas")
      .select("*, divida_parcelas(*)")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();
    if (error) throw error;
    return data;
  }

  async createAvista({ titulo, descricao, valor_total, saldo_id, categoria_id }) {
    const user = await AuthService.getUser();
    if (!user) throw new Error("Usuário não autenticado");
    const payload = {
      user_id: user.id,
      titulo,
      descricao: descricao || null,
      valor_total: parseFloat(valor_total),
      parcelado: false,
      saldo_id,
      categoria_id,
    };
    const { data, error } = await supabase
      .from("dividas")
      .insert([payload])
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async createParcelado({ titulo, descricao, valor_total, numero_parcelas, categoria_id, parcelas }) {
    const user = await AuthService.getUser();
    if (!user) throw new Error("Usuário não autenticado");
    const total = parseFloat(valor_total);
    const num = parseInt(numero_parcelas, 10);
    if (!num || num < 1) throw new Error("Número de parcelas inválido");
    const { data: divida, error: errDiv } = await supabase
      .from("dividas")
      .insert([
        {
          user_id: user.id,
          titulo,
          descricao: descricao || null,
          valor_total: total,
          parcelado: true,
          numero_parcelas: num,
          categoria_id,
        },
      ])
      .select()
      .single();
    if (errDiv) throw errDiv;

    let parcelasToCreate = parcelas;
    if (!parcelasToCreate || !Array.isArray(parcelasToCreate) || parcelasToCreate.length === 0) {
      const base = Math.floor((total / num) * 100) / 100;
      const list = [];
      let acc = 0;
      for (let i = 1; i <= num; i++) {
        let val = i < num ? base : parseFloat((total - acc).toFixed(2));
        acc = parseFloat((acc + val).toFixed(2));
        list.push({ numero: i, valor: val });
      }
      parcelasToCreate = list;
    }

    const rows = parcelasToCreate.map((p) => ({
      user_id: user.id,
      divida_id: divida.id,
      numero: parseInt(p.numero, 10),
      valor: parseFloat(p.valor),
      data_vencimento: p.data_vencimento || null,
    }));

    if (rows.length > 0) {
      const { error: errParc } = await supabase.from("divida_parcelas").insert(rows);
      if (errParc) throw errParc;
    }

    return divida;
  }

  async update(id, updates) {
    const { data, error } = await supabase
      .from("dividas")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async delete(id) {
    const { error } = await supabase.from("dividas").delete().eq("id", id);
    if (error) throw error;
    return true;
  }
}

export default new DividaService();
