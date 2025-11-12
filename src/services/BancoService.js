import supabase from "@/lib/supabaseClient";
import { useTheme } from "next-themes";

class BancoService {
  constructor() {
    // Caminhos fixos para logos na pasta public/banks
    this.bankAssets = {
      "Nubank": {
        logo: "/banks/nubank.svg",
      },
      "Mercado Pago": {
        logo: "/banks/mercado-pago.svg",
      },
      "C6 Bank": {
        logoDark: "/banks/c6 bank.svg",
        logoLight: "/banks/c6 bank- branco.svg",
      },
      "Banco do Brasil": {
        logo: "/banks/banco-do-brasil-sem-fundo.svg",
      },
      "Bradesco": {
        logo: "/banks/bradesco.svg",
      },
      "Itaú": {
        logo: "/banks/itau-fundo-azul.svg",
      },
      "Santander": {
        logo: "/banks/banco-santander-logo.svg",
      },
      "PicPay": {
        logo: "/banks/logo-PicPay.svg",
      },
      "BRB": {
        logo: "/banks/brb-logo.svg",
      },
    };
  }

  /**
   * Retorna todos os bancos com suas cores e logos associadas
   */
  async getAll(resolvedTheme = "system") {
    const { data, error } = await supabase
      .from("bancos")
      .select("*")
      .order("nome", { ascending: true });

    if (error) throw error;

    // Associa as logos e trata tema
    const bancosComLogos = data.map((bank) => {
      const asset = this.bankAssets[bank.nome] || {};
      let logo = asset.logo;

      if (resolvedTheme === "dark" && asset.logoLight) logo = asset.logoLight;
      else if (resolvedTheme === "light" && asset.logoDark) logo = asset.logoDark;

      return {
        ...bank,
        logo: logo || asset.logo,
        logoDark: asset.logoDark,
        logoLight: asset.logoLight,
      };
    });

    return bancosComLogos;
  }

  /**
   * Retorna um banco específico com logo
   */
  async getById(id, resolvedTheme = "system") {
    const { data, error } = await supabase
      .from("bancos")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    const asset = this.bankAssets[data.nome] || {};
    let logo = asset.logo;

    if (resolvedTheme === "dark" && asset.logoLight) logo = asset.logoLight;
    else if (resolvedTheme === "light" && asset.logoDark) logo = asset.logoDark;

    return {
      ...data,
      logo: logo || asset.logo,
      logoDark: asset.logoDark,
      logoLight: asset.logoLight,
    };
  }

  /**
   * Cria um novo banco (caso precise adicionar)
   */
  async create(nome, cor) {
    const { data, error } = await supabase
      .from("bancos")
      .insert([{ nome, cor }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Atualiza informações de um banco
   */
  async update(id, updates) {
    const { data, error } = await supabase
      .from("bancos")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Deleta um banco (geralmente apenas para admins)
   */
  async delete(id) {
    const { error } = await supabase.from("bancos").delete().eq("id", id);
    if (error) throw error;
    return true;
  }
}

export default new BancoService();
