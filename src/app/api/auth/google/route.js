import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const from = url.searchParams.get("from") || "/inicio";
    const origin = url.origin;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !anonKey) {
      console.error("Supabase envs missing", {
        hasUrl: !!supabaseUrl,
        hasAnon: !!anonKey,
      });
      return NextResponse.json(
        { success: false, error: "Variáveis de ambiente do Supabase não configuradas." },
        { status: 500 }
      );
    }

    const cookieStore = await cookies();
    // Create a response we can attach cookies to, we'll update Location after signIn
    const response = NextResponse.redirect(new URL("/login", request.url));

    const supabase = createServerClient(supabaseUrl, anonKey, {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
        set(name, value, options) {
          cookieStore.set(name, value, options);
          response.cookies.set({ name, value, ...options });
        },
        remove(name, options) {
          cookieStore.set(name, "", { ...options, maxAge: 0 });
          response.cookies.set({ name, value: "", ...options, maxAge: 0 });
        },
      },
    });

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/api/auth/callback?next=${encodeURIComponent(from)}`,
      },
    });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    if (data?.url) {
      // Point the response to Google's auth URL while keeping cookies set
      response.headers.set("Location", data.url);
      return response;
    }

    return NextResponse.json(
      { success: false, error: "URL de redirecionamento não fornecida." },
      { status: 500 }
    );
  } catch (err) {
    console.error("Erro ao iniciar OAuth do Google:", err);
    return NextResponse.json(
      { success: false, error: "Erro interno no servidor" },
      { status: 500 }
    );
  }
}
