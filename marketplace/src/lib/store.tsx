"use client"

import React, { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import type {
  Listing,
  Sale,
  PurchaseOrder,
  ListingStatus,
  SaleStatus,
  TokenType,
} from "./types"
import { TOKEN_PRICES } from "./types"

interface StoreContextType {
  listings: Listing[]
  sales: Sale[]
  orders: PurchaseOrder[]
  approveListing: (id: string) => void
  rejectListing: (id: string) => void
  pauseListing: (id: string) => void
  reactivateListing: (id: string) => void
  deleteListing: (id: string) => void
  purchaseTokens: (tokenType: TokenType, quantity: number, comprador: string) => void
  verifyPayment: (orderId: string) => void
  deliverOrder: (orderId: string) => void
  paySeller: (saleId: string) => void
}

const StoreContext = createContext<StoreContextType | null>(null)

export function useStore(): StoreContextType {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within StoreProvider")
  return ctx
}

const INITIAL_LISTINGS: Listing[] = [
  {
    id: "PUB-001",
    vendedor: "Carlos Crypto",
    tokenType: "Token1",
    description: "Token de energía renovable certificada",
    pricePerUnit: 150,
    quantity: 10,
    quantitySold: 0,
    status: "ACTIVO",
    createdAt: new Date("2024-01-05"),
  },
  {
    id: "PUB-002",
    vendedor: "María Blockchain",
    tokenType: "Token1",
    description: "Créditos de carbono verificados",
    pricePerUnit: 150,
    quantity: 5,
    quantitySold: 0,
    status: "ACTIVO",
    createdAt: new Date("2024-01-10"),
  },
  {
    id: "PUB-003",
    vendedor: "Tech Web3",
    tokenType: "Token2",
    description: "Certificados de eficiencia energética",
    pricePerUnit: 85,
    quantity: 20,
    quantitySold: 0,
    status: "ACTIVO",
    createdAt: new Date("2024-01-08"),
  },
  {
    id: "PUB-004",
    vendedor: "DeFi Solutions",
    tokenType: "Token3",
    description: "Bonos de biodiversidad",
    pricePerUnit: 220,
    quantity: 8,
    quantitySold: 0,
    status: "ACTIVO",
    createdAt: new Date("2024-01-03"),
  },
  {
    id: "PUB-005",
    vendedor: "Crypto Juan",
    tokenType: "Token4",
    description: "Certificados de agua limpia",
    pricePerUnit: 75,
    quantity: 15,
    quantitySold: 0,
    status: "ACTIVO",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "PUB-006",
    vendedor: "Ana Tokens",
    tokenType: "Token1",
    description: "Créditos de reforestación",
    pricePerUnit: 150,
    quantity: 3,
    quantitySold: 0,
    status: "PENDIENTE_APROBACION",
    createdAt: new Date("2024-01-15"),
  },
]

let listingCounter = 6
let saleCounter = 0
let orderCounter = 0

export function StoreProvider({ children }: { children: ReactNode }) {
  const [listings, setListings] = useState<Listing[]>(INITIAL_LISTINGS)
  const [sales, setSales] = useState<Sale[]>([])
  const [orders, setOrders] = useState<PurchaseOrder[]>([])

  const updateListingStatus = useCallback((id: string, status: ListingStatus) => {
    setListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status } : l))
    )
  }, [])

  const approveListing = useCallback(
    (id: string) => updateListingStatus(id, "ACTIVO"),
    [updateListingStatus]
  )

  const rejectListing = useCallback(
    (id: string) => updateListingStatus(id, "RECHAZADO"),
    [updateListingStatus]
  )

  const pauseListing = useCallback(
    (id: string) => updateListingStatus(id, "PAUSADO"),
    [updateListingStatus]
  )

  const reactivateListing = useCallback(
    (id: string) => updateListingStatus(id, "ACTIVO"),
    [updateListingStatus]
  )

  const deleteListing = useCallback(
    (id: string) => updateListingStatus(id, "ELIMINADO"),
    [updateListingStatus]
  )

  const purchaseTokens = useCallback(
    (tokenType: TokenType, quantity: number, comprador: string) => {
      setListings((prevListings) => {
        const activeListings = prevListings
          .filter(
            (l) =>
              l.tokenType === tokenType &&
              l.status === "ACTIVO" &&
              l.quantity - l.quantitySold > 0
          )
          .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())

        let remaining = quantity
        const newSales: Sale[] = []
        const updatedListings = [...prevListings]

        orderCounter++
        const orderId = `OC-${String(orderCounter).padStart(3, "0")}`

        for (const listing of activeListings) {
          if (remaining <= 0) break

          const available = listing.quantity - listing.quantitySold
          const take = Math.min(available, remaining)

          saleCounter++
          const saleId = `VTA-${String(saleCounter).padStart(3, "0")}`

          newSales.push({
            id: saleId,
            orderId,
            listingId: listing.id,
            vendedor: listing.vendedor,
            tokenType: tokenType,
            quantity: take,
            pricePerUnit: TOKEN_PRICES[tokenType],
            subtotal: take * TOKEN_PRICES[tokenType],
            status: "PENDIENTE_PAGO",
            createdAt: new Date(),
          })

          const idx = updatedListings.findIndex((l) => l.id === listing.id)
          const newSold = updatedListings[idx].quantitySold + take
          updatedListings[idx] = {
            ...updatedListings[idx],
            quantitySold: newSold,
            status: newSold >= updatedListings[idx].quantity ? "AGOTADO" : updatedListings[idx].status,
          }

          remaining -= take
        }

        const totalPrice = newSales.reduce((sum, s) => sum + s.subtotal, 0)
        const newOrder: PurchaseOrder = {
          id: orderId,
          tokenType,
          comprador,
          totalQuantity: quantity - remaining,
          totalPrice,
          paymentStatus: "PENDIENTE_PAGO",
          deliveryStatus: "PENDIENTE",
          createdAt: new Date(),
          saleIds: newSales.map((s) => s.id),
        }

        setSales((prev) => [...prev, ...newSales])
        setOrders((prev) => [...prev, newOrder])

        return updatedListings
      })
    },
    []
  )

  const verifyPayment = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, paymentStatus: "VERIFICADO" as const } : o
      )
    )
    setSales((prev) =>
      prev.map((s) =>
        s.orderId === orderId && s.status === "PENDIENTE_PAGO"
          ? { ...s, status: "PAGADO" as SaleStatus }
          : s
      )
    )
  }, [])

  const deliverOrder = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, deliveryStatus: "ENTREGADO" as const } : o
      )
    )
    setSales((prev) =>
      prev.map((s) =>
        s.orderId === orderId && s.status === "PAGADO"
          ? { ...s, status: "PENDIENTE_PAGO_VENDEDOR" as SaleStatus }
          : s
      )
    )
  }, [])

  const paySeller = useCallback((saleId: string) => {
    setSales((prev) =>
      prev.map((s) =>
        s.id === saleId && s.status === "PENDIENTE_PAGO_VENDEDOR"
          ? { ...s, status: "COMPLETADO" as SaleStatus }
          : s
      )
    )
  }, [])

  return (
    <StoreContext.Provider
      value={{
        listings,
        sales,
        orders,
        approveListing,
        rejectListing,
        pauseListing,
        reactivateListing,
        deleteListing,
        purchaseTokens,
        verifyPayment,
        deliverOrder,
        paySeller,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}
