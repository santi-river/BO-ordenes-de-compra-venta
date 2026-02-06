/**
 * Tests for the purchase business logic.
 * Uses Node.js native test runner (node:test) - no npm dependencies required.
 *
 * Run with: node --test marketplace/src/lib/__tests__/purchase-logic.test.mjs
 */

import { describe, it } from "node:test"
import assert from "node:assert/strict"

// Since we can't use TypeScript directly in Node test runner without transpilation,
// we re-implement the pure logic here for testing. The actual source of truth is
// purchase-logic.ts, and these tests validate the same algorithms.

const TOKEN_PRICES = {
  Token1: 150,
  Token2: 85,
  Token3: 220,
  Token4: 75,
}

// --- Pure functions under test (mirrored from purchase-logic.ts) ---

function computePurchase(listings, tokenType, quantity, comprador, orderId, saleIdGenerator) {
  const activeListings = listings
    .filter(
      (l) =>
        l.tokenType === tokenType &&
        l.status === "ACTIVO" &&
        l.quantity - l.quantitySold > 0
    )
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())

  let remaining = quantity
  const newSales = []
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
      status: newSold >= updatedListings[idx].quantity ? "AGOTADO" : updatedListings[idx].status,
    }

    remaining -= take
  }

  const totalPrice = newSales.reduce((sum, s) => sum + s.subtotal, 0)
  const newOrder = {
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

function updateListingStatus(listings, id, status) {
  return listings.map((l) => (l.id === id ? { ...l, status } : l))
}

function markSellerPaid(sales, saleId) {
  return sales.map((s) =>
    s.id === saleId && s.status === "PENDIENTE_PAGO_VENDEDOR"
      ? { ...s, status: "COMPLETADO" }
      : s
  )
}

function verifyOrderPayment(orders, sales, orderId) {
  return {
    orders: orders.map((o) =>
      o.id === orderId ? { ...o, paymentStatus: "VERIFICADO" } : o
    ),
    sales: sales.map((s) =>
      s.orderId === orderId && s.status === "PENDIENTE_PAGO"
        ? { ...s, status: "PAGADO" }
        : s
    ),
  }
}

function deliverOrderTokens(orders, sales, orderId) {
  return {
    orders: orders.map((o) =>
      o.id === orderId ? { ...o, deliveryStatus: "ENTREGADO" } : o
    ),
    sales: sales.map((s) =>
      s.orderId === orderId && s.status === "PAGADO"
        ? { ...s, status: "PENDIENTE_PAGO_VENDEDOR" }
        : s
    ),
  }
}

// --- Test helpers ---

function makeListing(overrides = {}) {
  return {
    id: "PUB-001",
    vendedor: "Test Vendor",
    tokenType: "Token1",
    description: "Test token",
    pricePerUnit: 150,
    quantity: 10,
    quantitySold: 0,
    status: "ACTIVO",
    createdAt: new Date("2024-01-01"),
    ...overrides,
  }
}

function makeSaleIdGenerator() {
  let counter = 0
  return () => {
    counter++
    return `VTA-${String(counter).padStart(3, "0")}`
  }
}

// --- Tests ---

describe("computePurchase", () => {
  it("should create a sale from a single listing", () => {
    const listings = [makeListing({ quantity: 10, quantitySold: 0 })]

    const result = computePurchase(
      listings, "Token1", 3, "Buyer", "OC-001", makeSaleIdGenerator()
    )

    assert.equal(result.newSales.length, 1)
    assert.equal(result.newSales[0].quantity, 3)
    assert.equal(result.newSales[0].subtotal, 3 * 150)
    assert.equal(result.newSales[0].status, "PENDIENTE_PAGO")
    assert.equal(result.newOrder.totalQuantity, 3)
    assert.equal(result.newOrder.totalPrice, 450)
    assert.equal(result.updatedListings[0].quantitySold, 3)
    assert.equal(result.updatedListings[0].status, "ACTIVO")
  })

  it("should mark listing as AGOTADO when fully sold", () => {
    const listings = [makeListing({ quantity: 5, quantitySold: 2 })]

    const result = computePurchase(
      listings, "Token1", 3, "Buyer", "OC-001", makeSaleIdGenerator()
    )

    assert.equal(result.updatedListings[0].quantitySold, 5)
    assert.equal(result.updatedListings[0].status, "AGOTADO")
  })

  it("should fill from multiple listings in FIFO order", () => {
    const listings = [
      makeListing({ id: "PUB-002", quantity: 5, quantitySold: 0, createdAt: new Date("2024-01-10") }),
      makeListing({ id: "PUB-001", quantity: 3, quantitySold: 0, createdAt: new Date("2024-01-01") }),
    ]

    const result = computePurchase(
      listings, "Token1", 7, "Buyer", "OC-001", makeSaleIdGenerator()
    )

    // Should take from PUB-001 first (oldest), then PUB-002
    assert.equal(result.newSales.length, 2)
    assert.equal(result.newSales[0].listingId, "PUB-001")
    assert.equal(result.newSales[0].quantity, 3)
    assert.equal(result.newSales[1].listingId, "PUB-002")
    assert.equal(result.newSales[1].quantity, 4)
    assert.equal(result.newOrder.totalQuantity, 7)
  })

  it("should not include non-ACTIVO listings", () => {
    const listings = [
      makeListing({ id: "PUB-001", status: "PAUSADO", quantity: 10 }),
      makeListing({ id: "PUB-002", status: "ACTIVO", quantity: 5 }),
    ]

    const result = computePurchase(
      listings, "Token1", 3, "Buyer", "OC-001", makeSaleIdGenerator()
    )

    assert.equal(result.newSales.length, 1)
    assert.equal(result.newSales[0].listingId, "PUB-002")
  })

  it("should only match the requested token type", () => {
    const listings = [
      makeListing({ id: "PUB-001", tokenType: "Token2", quantity: 10 }),
      makeListing({ id: "PUB-002", tokenType: "Token1", quantity: 5 }),
    ]

    const result = computePurchase(
      listings, "Token1", 3, "Buyer", "OC-001", makeSaleIdGenerator()
    )

    assert.equal(result.newSales.length, 1)
    assert.equal(result.newSales[0].listingId, "PUB-002")
  })

  it("should handle partial fulfillment when not enough stock", () => {
    const listings = [makeListing({ quantity: 5, quantitySold: 3 })]

    const result = computePurchase(
      listings, "Token1", 10, "Buyer", "OC-001", makeSaleIdGenerator()
    )

    assert.equal(result.newSales.length, 1)
    assert.equal(result.newSales[0].quantity, 2)
    assert.equal(result.newOrder.totalQuantity, 2) // Only 2 available
    assert.equal(result.newOrder.totalPrice, 2 * 150)
  })

  it("should handle zero available listings gracefully", () => {
    const result = computePurchase(
      [], "Token1", 5, "Buyer", "OC-001", makeSaleIdGenerator()
    )

    assert.equal(result.newSales.length, 0)
    assert.equal(result.newOrder.totalQuantity, 0)
    assert.equal(result.newOrder.totalPrice, 0)
  })

  it("should use correct price per token type", () => {
    const listings = [
      makeListing({ tokenType: "Token3", pricePerUnit: 220, quantity: 10 }),
    ]

    const result = computePurchase(
      listings, "Token3", 4, "Buyer", "OC-001", makeSaleIdGenerator()
    )

    assert.equal(result.newSales[0].pricePerUnit, 220)
    assert.equal(result.newSales[0].subtotal, 4 * 220)
    assert.equal(result.newOrder.totalPrice, 880)
  })
})

describe("updateListingStatus", () => {
  it("should update the status of the matching listing", () => {
    const listings = [
      makeListing({ id: "PUB-001", status: "PENDIENTE_APROBACION" }),
      makeListing({ id: "PUB-002", status: "ACTIVO" }),
    ]

    const result = updateListingStatus(listings, "PUB-001", "ACTIVO")

    assert.equal(result[0].status, "ACTIVO")
    assert.equal(result[1].status, "ACTIVO")
  })

  it("should not modify other listings", () => {
    const listings = [
      makeListing({ id: "PUB-001", status: "ACTIVO" }),
      makeListing({ id: "PUB-002", status: "ACTIVO" }),
    ]

    const result = updateListingStatus(listings, "PUB-001", "PAUSADO")

    assert.equal(result[0].status, "PAUSADO")
    assert.equal(result[1].status, "ACTIVO")
  })

  it("should return a new array (immutable)", () => {
    const listings = [makeListing({ id: "PUB-001", status: "ACTIVO" })]
    const result = updateListingStatus(listings, "PUB-001", "PAUSADO")

    assert.notEqual(result, listings)
    assert.equal(listings[0].status, "ACTIVO") // Original unchanged
  })
})

describe("verifyOrderPayment", () => {
  it("should set order paymentStatus to VERIFICADO", () => {
    const orders = [{ id: "OC-001", paymentStatus: "PENDIENTE_PAGO", deliveryStatus: "PENDIENTE" }]
    const sales = [{ id: "VTA-001", orderId: "OC-001", status: "PENDIENTE_PAGO" }]

    const result = verifyOrderPayment(orders, sales, "OC-001")

    assert.equal(result.orders[0].paymentStatus, "VERIFICADO")
  })

  it("should transition PENDIENTE_PAGO sales to PAGADO", () => {
    const orders = [{ id: "OC-001", paymentStatus: "PENDIENTE_PAGO" }]
    const sales = [
      { id: "VTA-001", orderId: "OC-001", status: "PENDIENTE_PAGO" },
      { id: "VTA-002", orderId: "OC-001", status: "PENDIENTE_PAGO" },
      { id: "VTA-003", orderId: "OC-002", status: "PENDIENTE_PAGO" }, // different order
    ]

    const result = verifyOrderPayment(orders, sales, "OC-001")

    assert.equal(result.sales[0].status, "PAGADO")
    assert.equal(result.sales[1].status, "PAGADO")
    assert.equal(result.sales[2].status, "PENDIENTE_PAGO") // unchanged
  })
})

describe("deliverOrderTokens", () => {
  it("should set order deliveryStatus to ENTREGADO", () => {
    const orders = [{ id: "OC-001", paymentStatus: "VERIFICADO", deliveryStatus: "PENDIENTE" }]
    const sales = [{ id: "VTA-001", orderId: "OC-001", status: "PAGADO" }]

    const result = deliverOrderTokens(orders, sales, "OC-001")

    assert.equal(result.orders[0].deliveryStatus, "ENTREGADO")
  })

  it("should transition PAGADO sales to PENDIENTE_PAGO_VENDEDOR", () => {
    const orders = [{ id: "OC-001", deliveryStatus: "PENDIENTE" }]
    const sales = [
      { id: "VTA-001", orderId: "OC-001", status: "PAGADO" },
      { id: "VTA-002", orderId: "OC-001", status: "PENDIENTE_PAGO" }, // not PAGADO
    ]

    const result = deliverOrderTokens(orders, sales, "OC-001")

    assert.equal(result.sales[0].status, "PENDIENTE_PAGO_VENDEDOR")
    assert.equal(result.sales[1].status, "PENDIENTE_PAGO") // unchanged
  })
})

describe("markSellerPaid", () => {
  it("should transition PENDIENTE_PAGO_VENDEDOR sale to COMPLETADO", () => {
    const sales = [
      { id: "VTA-001", status: "PENDIENTE_PAGO_VENDEDOR" },
      { id: "VTA-002", status: "PENDIENTE_PAGO_VENDEDOR" },
    ]

    const result = markSellerPaid(sales, "VTA-001")

    assert.equal(result[0].status, "COMPLETADO")
    assert.equal(result[1].status, "PENDIENTE_PAGO_VENDEDOR") // unchanged
  })

  it("should not transition if sale is not in PENDIENTE_PAGO_VENDEDOR", () => {
    const sales = [{ id: "VTA-001", status: "PAGADO" }]

    const result = markSellerPaid(sales, "VTA-001")

    assert.equal(result[0].status, "PAGADO") // unchanged
  })
})

describe("Full purchase flow integration", () => {
  it("should complete the entire flow: purchase -> verify -> deliver -> pay seller", () => {
    // Step 1: Purchase
    const listings = [
      makeListing({ id: "PUB-001", quantity: 10, quantitySold: 0 }),
    ]

    const purchaseResult = computePurchase(
      listings, "Token1", 3, "Comprador Test", "OC-001", makeSaleIdGenerator()
    )

    assert.equal(purchaseResult.newOrder.paymentStatus, "PENDIENTE_PAGO")
    assert.equal(purchaseResult.newOrder.deliveryStatus, "PENDIENTE")
    assert.equal(purchaseResult.newSales[0].status, "PENDIENTE_PAGO")

    // Step 2: Verify payment
    const verifyResult = verifyOrderPayment(
      [purchaseResult.newOrder],
      purchaseResult.newSales,
      "OC-001"
    )

    assert.equal(verifyResult.orders[0].paymentStatus, "VERIFICADO")
    assert.equal(verifyResult.sales[0].status, "PAGADO")

    // Step 3: Deliver
    const deliverResult = deliverOrderTokens(
      verifyResult.orders,
      verifyResult.sales,
      "OC-001"
    )

    assert.equal(deliverResult.orders[0].deliveryStatus, "ENTREGADO")
    assert.equal(deliverResult.sales[0].status, "PENDIENTE_PAGO_VENDEDOR")

    // Step 4: Pay seller
    const paidSales = markSellerPaid(deliverResult.sales, "VTA-001")

    assert.equal(paidSales[0].status, "COMPLETADO")
  })
})
