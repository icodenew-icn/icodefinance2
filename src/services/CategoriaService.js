import supabase from "@/lib/supabaseClient";
import AuthService from "./AuthService";

class CategoriaService {
  async getAll() {
    try {
      const user = await AuthService.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const { data, error } = await supabase
        .from("categorias")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error("Erro em CategoriaService.getAll:", err);
      throw err;
    }
  }

  async create({ nome, tipo, descricao }) {
    try {
      const user = await AuthService.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const { data, error } = await supabase
        .from("categorias")
        .insert([
          {
            nome,
            tipo: tipo || "entrada",
            descricao: descricao || null,
            user_id: user.id,
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error("Erro em CategoriaService.create:", err);
      throw err;
    }
  }

  async getOrCreateDebtCategory() {
    try {
      const user = await AuthService.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const nome = "Dívidas";
      const tipo = "saida";

      const { data: found, error: findErr } = await supabase
        .from("categorias")
        .select("*")
        .eq("user_id", user.id)
        .eq("nome", nome)
        .eq("tipo", tipo)
        .limit(1)
        .maybeSingle();

      if (findErr) throw findErr;
      if (found) return found;

      const { data, error } = await supabase
        .from("categorias")
        .insert([
          {
            user_id: user.id,
            nome,
            tipo,
            descricao: null,
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error("Erro em CategoriaService.getOrCreateDebtCategory:", err);
      throw err;
    }
  }

  async update(id, updates) {
    try {
      const { data, error } = await supabase
        .from("categorias")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error("Erro em CategoriaService.update:", err);
      throw err;
    }
  }

  async delete(id) {
    try {
      const { error } = await supabase
        .from("categorias")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return true;
    } catch (err) {
      console.error("Erro em CategoriaService.delete:", err);
      throw err;
    }
  }
}

export default new CategoriaService();