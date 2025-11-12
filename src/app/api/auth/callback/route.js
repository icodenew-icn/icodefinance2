import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function GET(request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") || "/inicio";

  if (!code) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const cookieStore = await cookies();
    const res = NextResponse.redirect(new URL(next, request.url));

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
            res.cookies.set({ name, value, ...options });
          },
          remove(name, options) {
            cookieStore.set(name, "", { ...options, maxAge: 0 });
            res.cookies.set({ name, value: "", ...options, maxAge: 0 });
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(new URL("/login?error=oauth_callback", request.url));
    }

    const { data } = await supabase.auth.getSession();
    const access = data?.session?.access_token || "";
    const refresh = data?.session?.refresh_token || "";

    const bridge = new URL("/auth/bridge", request.url);
    bridge.searchParams.set("next", next);
    if (access) bridge.searchParams.set("access_token", access);
    if (refresh) bridge.searchParams.set("refresh_token", refresh);

    return NextResponse.redirect(bridge);
  } catch (err) {
    console.error("Erro no callback OAuth:", err);
    return NextResponse.redirect(new URL("/login?error=oauth_internal", request.url));
  }
}
