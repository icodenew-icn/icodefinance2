import supabase from "@/lib/supabaseClient";

class AuthService {
  // Registrar com email + senha + metadados
  async registerWithEmail(email, password, metadata = {}) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
    const emailRedirectTo = appUrl
      ? `${appUrl}/api/auth/callback?next=${encodeURIComponent("/inicio")}`
      : undefined;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo, data: metadata },
    });
    if (error) throw error;
    return data;
  }

  // Login com email + senha
  async loginWithEmail(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  }

  async setPassword(newPassword) {
    const { data, error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    return data;
  }

  // Iniciar login com Google (redirecionamento via API)
  async loginWithGoogle(from = "/inicio") {
    const dest = `/api/auth/google?from=${encodeURIComponent(from)}`;
    if (typeof window !== "undefined") {
      window.location.href = dest;
      return;
    }
    return dest;
  }

  // Logout
  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return true;
  }

  // Obter sessão atual
  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  }

  // Obter usuário atual (com metadata)
  async getUser() {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session) return null;
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      return data.user;
    } catch (err) {
      // Evita quebrar com AuthSessionMissingError quando ainda não há sessão no client
      if (err?.name === "AuthSessionMissingError") return null;
      throw err;
    }
  }
}

export default new AuthService();
