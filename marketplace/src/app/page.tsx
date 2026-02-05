"use client"

import { useState } from "react"
import { StoreProvider } from "@/lib/store"
import { DashboardTab } from "@/components/DashboardTab"
import { MarketplaceTab } from "@/components/MarketplaceTab"
import { SalesListingsTab } from "@/components/SalesListingsTab"
import { PurchasesTab } from "@/components/PurchasesTab"
import { Leaf } from "lucide-react"

type TabKey = "dashboard" | "mercado" | "solicitudes" | "compras"

const TABS: { key: TabKey; label: string }[] = [
  { key: "dashboard", label: "Dashboard" },
  { key: "mercado", label: "Mercado" },
  { key: "solicitudes", label: "Solicitudes de venta" },
  { key: "compras", label: "Compras" },
]

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard")

  return (
    <StoreProvider>
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="mx-auto max-w-7xl px-4 py-4 flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary">
              <Leaf className="h-5 w-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-foreground">
              Marketplace atributos ambientales
            </h1>
          </div>
        </header>

        <nav className="border-b bg-card">
          <div className="mx-auto max-w-7xl px-4 flex gap-1 py-2">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab.key
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </nav>

        <main className="mx-auto max-w-7xl px-4 py-6">
          {activeTab === "dashboard" && <DashboardTab />}
          {activeTab === "mercado" && <MarketplaceTab />}
          {activeTab === "solicitudes" && <SalesListingsTab />}
          {activeTab === "compras" && <PurchasesTab />}
        </main>
      </div>
    </StoreProvider>
  )
}
