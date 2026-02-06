"use client"

import React, { createContext, useContext, useState, useCallback, useRef, type ReactNode } from "react"
import type {
  Listing,
  Sale,
  PurchaseOrder,
  ListingStatus,
  TokenType,
} from "./types"
import {
  computePurchase,
  updateListingStatus as updateListingStatusPure,
  verifyOrderPayment,
  deliverOrderTokens,
  markSellerPaid,
} from "./purchase-logic"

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

export function StoreProvider({ children }: { children: ReactNode }) {
  const [listings, setListings] = useState<Listing[]>(INITIAL_LISTINGS)
  const [sales, setSales] = useState<Sale[]>([])
  const [orders, setOrders] = useState<PurchaseOrder[]>([])

  const saleCounterRef = useRef(0)
  const orderCounterRef = useRef(0)
  const listingsRef = useRef(listings)
  listingsRef.current = listings
  const salesRef = useRef(sales)
  salesRef.current = sales
  const ordersRef = useRef(orders)
  ordersRef.current = orders

  const updateListingStatus = useCallback((id: string, status: ListingStatus) => {
    setListings((prev) => updateListingStatusPure(prev, id, status))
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
      orderCounterRef.current++
      const orderId = `OC-${String(orderCounterRef.current).padStart(3, "0")}`

      const result = computePurchase(
        listingsRef.current,
        tokenType,
        quantity,
        comprador,
        orderId,
        () => {
          saleCounterRef.current++
          return `VTA-${String(saleCounterRef.current).padStart(3, "0")}`
        }
      )

      setListings(result.updatedListings)
      setSales((prev) => [...prev, ...result.newSales])
      setOrders((prev) => [...prev, result.newOrder])
    },
    []
  )

  const verifyPayment = useCallback((orderId: string) => {
    const result = verifyOrderPayment(ordersRef.current, salesRef.current, orderId)
    setOrders(result.orders)
    setSales(result.sales)
  }, [])

  const deliverOrder = useCallback((orderId: string) => {
    const result = deliverOrderTokens(ordersRef.current, salesRef.current, orderId)
    setOrders(result.orders)
    setSales(result.sales)
  }, [])

  const paySeller = useCallback((saleId: string) => {
    setSales((prev) => markSellerPaid(prev, saleId))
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
