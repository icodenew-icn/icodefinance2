"use client"

import { usePathname } from "next/navigation"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"

export function HeaderWithBreadcrumb() {
  const pathname = usePathname()

  const segments = pathname
    .split("/")
    .filter(Boolean)

  return (
    <header
      className="
        flex h-12 px-4 items-center gap-3
        border-b bg-background/80 backdrop-blur-sm
      "
    >
      {/* ✅ Botão sempre visível no light/dark */}
      <SidebarTrigger
        className="
          -ml-1 size-6 flex items-center justify-center
          text-black dark:text-white 
          hover:text-primary dark:hover:text-primary
          transition
        "
      />

      <Separator orientation="vertical" className="h-5" />

      {/* ✅ Breadcrumb mais clean, menor e elegante */}
      <Breadcrumb>
        <BreadcrumbList className="text-sm">
          {segments.slice(0, -1).map((segment, index) => {
            const href = "/" + segments.slice(0, index + 1).join("/")

            return (
              <div key={href} className="flex items-center">
                <BreadcrumbItem>
                  <BreadcrumbLink href={href}>
                    {formatSegment(segment)}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </div>
            )
          })}

          <BreadcrumbItem>
            <BreadcrumbPage className="font-medium">
              {formatSegment(segments[segments.length - 1] || "Início")}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </header>
  )
}

function formatSegment(segment) {
  return segment
    .replace(/-/g, " ")
    .replace(/\b\w/g, (l) => l.toUpperCase())
}
