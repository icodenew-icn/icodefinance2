"use client";

import * as React from "react";
import {
  SquareTerminal,
  PieChart,
  ArrowDownCircle,
  ArrowUpCircle,
} from "lucide-react"; // ✅ IMPORTAÇÃO CORRETA

import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

const LOGO_NAME = process.env.NEXT_PUBLIC_LOGO_NAME || "Meu Financeiro";
const LOGO_ICON = process.env.NEXT_PUBLIC_LOGO_ICON || "$";

// ✅ MENU REAL DEFINIDO AGORA SEM ERRO
const navMain = [
  { title: "Início", url: "/inicio", icon: SquareTerminal },
  { title: "Saldos", url: "/saldos", icon: PieChart },
  { title: "Entradas", url: "/entradas", icon: ArrowDownCircle },
  { title: "Saídas", url: "/saidas", icon: ArrowUpCircle },
];

export function AppSidebar({ user }) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <TeamSwitcher
          teams={[
            {
              name: LOGO_NAME,
              logo: () => <span className="text-xl">{LOGO_ICON}</span>,
              plan: "Plano Básico",
            },
          ]}
        />
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>

      <SidebarFooter>
        {user && <NavUser user={user} />}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
