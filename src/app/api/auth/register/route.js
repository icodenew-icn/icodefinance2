import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(request) {
  try {
    const { email, password, name, phone } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email e senha são obrigatórios" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const response = NextResponse.json({ success: true });

    // Cria o client SSR
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          get(name) {
            return cookieStore.get(name)?.value;
          },
          set(name, value, options) {
            cookieStore.set(name, value, options);
            response.cookies.set(name, value, options);
          },
          remove(name, options) {
            cookieStore.set(name, "", { ...options, maxAge: 0 });
            response.cookies.set(name, "", { ...options, maxAge: 0 });
          },
        },
      }
    );

    // Faz o registro e adiciona metadados
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
    const emailRedirectTo = appUrl
      ? `${appUrl}/api/auth/callback?next=${encodeURIComponent("/inicio")}`
      : undefined;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo,
        data: {
          name: name || "",
          phone: phone || "",
        },
      },
    });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    // ✅ Inclui metadados no retorno
    return NextResponse.json({
      success: true,
      message: "Usuário registrado com sucesso",
      user: {
        id: data.user?.id,
        email: data.user?.email,
        raw_user_meta_data: data.user?.user_metadata || {},
      },
    });
  } catch (err) {
    console.error("Erro no registro:", err);
    return NextResponse.json(
      { success: false, error: "Erro interno no servidor" },
      { status: 500 }
    );
  }
}
