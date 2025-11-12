import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(req) {
  const res = NextResponse.next();
  const url = req.nextUrl;
  const path = url.pathname;

  // Ignora arquivos estáticos e rotas públicas
  if (
    path.startsWith("/_next") ||
    path.startsWith("/api") ||
    path.startsWith("/static") ||
    path === "/favicon.ico"
  ) {
    return res;
  }

  // Lista de rotas públicas
  const publicRoutes = ["/login", "/register", "/auth/bridge"];
  const isPublic = publicRoutes.includes(path);

  // ⚙️ Cria o Supabase SSR client com o mesmo request/response
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return req.cookies.get(name)?.value;
        },
        set(name, value, options) {
          res.cookies.set({ name, value, ...options });
        },
        remove(name, options) {
          res.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  // 🔍 Pega sessão do usuário autenticado
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    console.error("Erro ao buscar sessão:", error.message);
  }

  // 🚫 Se não tiver sessão e rota for protegida
  if (!session && !isPublic) {
    const redirectUrl = new URL("/login", req.url);
    redirectUrl.searchParams.set("from", path);
    return NextResponse.redirect(redirectUrl);
  }

  // ✅ Se tiver sessão e acessar /login ou /register → vai pra /inicio
  if (session && (path === "/login" || path === "/register" || path === "/")) {
    return NextResponse.redirect(new URL("/inicio", req.url));
  }

  return res;
}

export const config = {
  matcher: ["/:path*"],
};
