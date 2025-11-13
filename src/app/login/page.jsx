import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export const dynamic = "force-dynamic";

const LOGO_NAME = process.env.NEXT_PUBLIC_LOGO_NAME || "Meu Financeiro";
const LOGO_ICON = process.env.NEXT_PUBLIC_LOGO_ICON || "$";

export default function LoginPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        {/* LOGO DINÂMICO */}
        <a
          href="#"
          className="flex items-center gap-2 self-center font-medium"
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground text-sm">
            {LOGO_ICON}
          </div>
          {LOGO_NAME}
        </a>

        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
