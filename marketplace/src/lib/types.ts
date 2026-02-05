export type TokenType = "Token1" | "Token2" | "Token3" | "Token4"

export const TOKEN_PRICES: Record<TokenType, number> = {
  Token1: 150,
  Token2: 85,
  Token3: 220,
  Token4: 75,
}

export type ListingStatus =
  | "PENDIENTE_APROBACION"
  | "ACTIVO"
  | "PAUSADO"
  | "RECHAZADO"
  | "ELIMINADO"
  | "AGOTADO"

export type SaleStatus =
  | "PENDIENTE_PAGO"
  | "PAGADO"
  | "ENTREGADO"
  | "PENDIENTE_PAGO_VENDEDOR"
  | "COMPLETADO"

export type PaymentStatus = "PENDIENTE_PAGO" | "VERIFICADO"
export type DeliveryStatus = "PENDIENTE" | "ENTREGADO"

export interface Listing {
  id: string
  vendedor: string
  tokenType: TokenType
  description: string
  pricePerUnit: number
  quantity: number
  quantitySold: number
  status: ListingStatus
  createdAt: Date
}

export interface Sale {
  id: string
  orderId: string
  listingId: string
  vendedor: string
  tokenType: TokenType
  quantity: number
  pricePerUnit: number
  subtotal: number
  status: SaleStatus
  createdAt: Date
}

export interface PurchaseOrder {
  id: string
  tokenType: TokenType
  comprador: string
  totalQuantity: number
  totalPrice: number
  paymentStatus: PaymentStatus
  deliveryStatus: DeliveryStatus
  createdAt: Date
  saleIds: string[]
}

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  PENDIENTE_APROBACION: "Pendiente Aprobación",
  ACTIVO: "Activo",
  PAUSADO: "Pausado",
  RECHAZADO: "Rechazado",
  ELIMINADO: "Eliminado",
  AGOTADO: "Agotado",
}

export const SALE_STATUS_LABELS: Record<SaleStatus, string> = {
  PENDIENTE_PAGO: "Pendiente Pago",
  PAGADO: "Pagado",
  ENTREGADO: "Entregado",
  PENDIENTE_PAGO_VENDEDOR: "Pago Vendedor Pendiente",
  COMPLETADO: "Completado",
}
