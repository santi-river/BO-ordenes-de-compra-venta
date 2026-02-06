/**
 * Pure business logic for purchase operations, extracted for testability.
 * No React dependencies - can be tested with Node.js test runner directly.
 */

import type { Listing, Sale, PurchaseOrder, TokenType } from "./types"
import { TOKEN_PRICES } from "./types"

export interface PurchaseResult {
  updatedListings: Listing[]
  newSales: Sale[]
  newOrder: PurchaseOrder
}

/**
 * Computes the result of a token purchase against available listings.
 * Fills the order from the oldest active listings first (FIFO).
 */
export function computePurchase(
  listings: Listing[],
  tokenType: TokenType,
  quantity: number,
  comprador: string,
  orderId: string,
  saleIdGenerator: () => string
): PurchaseResult {
  const activeListings = listings
    .filter(
      (l) =>
        l.tokenType === tokenType &&
        l.status === "ACTIVO" &&
        l.quantity - l.quantitySold > 0
    )
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())

  let remaining = quantity
  const newSales: Sale[] = []
  const updatedListings = [...listings]

  for (const listing of activeListings) {
    if (remaining <= 0) break

    const available = listing.quantity - listing.quantitySold
    const take = Math.min(available, remaining)

    const saleId = saleIdGenerator()

    newSales.push({
      id: saleId,
      orderId,
      listingId: listing.id,
      vendedor: listing.vendedor,
      tokenType,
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
      status:
        newSold >= updatedListings[idx].quantity
          ? "AGOTADO"
          : updatedListings[idx].status,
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

  return { updatedListings, newSales, newOrder }
}

/**
 * Updates listing status immutably.
 */
export function updateListingStatus(
  listings: Listing[],
  id: string,
  status: Listing["status"]
): Listing[] {
  return listings.map((l) => (l.id === id ? { ...l, status } : l))
}

/**
 * Transitions a sale to COMPLETADO if it's in PENDIENTE_PAGO_VENDEDOR.
 */
export function markSellerPaid(sales: Sale[], saleId: string): Sale[] {
  return sales.map((s) =>
    s.id === saleId && s.status === "PENDIENTE_PAGO_VENDEDOR"
      ? { ...s, status: "COMPLETADO" as const }
      : s
  )
}

/**
 * Verifies payment for an order: sets order paymentStatus to VERIFICADO
 * and transitions associated PENDIENTE_PAGO sales to PAGADO.
 */
export function verifyOrderPayment(
  orders: PurchaseOrder[],
  sales: Sale[],
  orderId: string
): { orders: PurchaseOrder[]; sales: Sale[] } {
  return {
    orders: orders.map((o) =>
      o.id === orderId ? { ...o, paymentStatus: "VERIFICADO" as const } : o
    ),
    sales: sales.map((s) =>
      s.orderId === orderId && s.status === "PENDIENTE_PAGO"
        ? { ...s, status: "PAGADO" as const }
        : s
    ),
  }
}

/**
 * Delivers an order: sets order deliveryStatus to ENTREGADO
 * and transitions associated PAGADO sales to PENDIENTE_PAGO_VENDEDOR.
 */
export function deliverOrderTokens(
  orders: PurchaseOrder[],
  sales: Sale[],
  orderId: string
): { orders: PurchaseOrder[]; sales: Sale[] } {
  return {
    orders: orders.map((o) =>
      o.id === orderId ? { ...o, deliveryStatus: "ENTREGADO" as const } : o
    ),
    sales: sales.map((s) =>
      s.orderId === orderId && s.status === "PAGADO"
        ? { ...s, status: "PENDIENTE_PAGO_VENDEDOR" as const }
        : s
    ),
  }
}
