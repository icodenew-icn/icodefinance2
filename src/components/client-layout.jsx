"use client";

import { usePathname } from "next/navigation";
import { ThemeProvider } from "@/components/theme-provider";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { HeaderWithBreadcrumb } from "@/components/header-breadcrumb";
import { useUser } from "@/hooks/useUser";
import { Toaster } from "@/components/ui/sonner"; // ✅ já está importado


export function ClientLayout({ children }) {
  const pathname = usePathname();
  const { user, loading } = useUser();

  const hideSidebar = pathname === "/login" || pathname === "/register";

  return (
    <ThemeProvider attribute="class" defaultTheme="system">
      {hideSidebar ? (
        <main className="min-h-screen">{children}</main>
      ) : loading ? (
        <div className="flex h-screen items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-gray-100"></div>
        </div>
      ) : (
        <SidebarProvider>
          <AppSidebar user={user} />
          <SidebarInset>
            <HeaderWithBreadcrumb />
            <main className="p-4">{children}</main>
          </SidebarInset>
        </SidebarProvider>
      )}

      {/* ✅ Aqui vai o Sonner global */}
   <Toaster position="bottom-right" richColors  />

    </ThemeProvider>
  );
}
