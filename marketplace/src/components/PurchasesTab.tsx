"use client"

import { useState } from "react"
import { useStore } from "@/lib/store"
import { PurchaseOrder, Sale, SALE_STATUS_LABELS } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible"
import {
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  CheckCircle,
  Package,
  ArrowRight,
} from "lucide-react"

function PurchasesTab() {
  const { orders, sales, verifyPayment, deliverOrder } = useStore()
  const [openOrders, setOpenOrders] = useState<Set<string>>(new Set())

  const toggleOrder = (orderId: string) => {
    setOpenOrders((prev) => {
      const next = new Set(prev)
      if (next.has(orderId)) {
        next.delete(orderId)
      } else {
        next.add(orderId)
      }
      return next
    })
  }

  const sortedOrders = [...orders].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  )

  const getSalesForOrder = (order: PurchaseOrder): Sale[] => {
    return sales.filter((s) => order.saleIds.includes(s.id))
  }

  const hasActions = (order: PurchaseOrder): boolean => {
    if (order.paymentStatus === "PENDIENTE_PAGO") return true
    if (order.paymentStatus === "VERIFICADO" && order.deliveryStatus === "PENDIENTE") return true
    return false
  }

  const getSaleStatusVariant = (
    status: Sale["status"]
  ): "warning" | "default" | "success" => {
    switch (status) {
      case "PENDIENTE_PAGO":
        return "warning"
      case "PAGADO":
        return "default"
      case "ENTREGADO":
        return "default"
      case "PENDIENTE_PAGO_VENDEDOR":
        return "warning"
      case "COMPLETADO":
        return "success"
      default:
        return "default"
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Órdenes de Compra</h2>

      {/* Status flow diagram */}
      <div className="py-3">
        <p className="text-xs text-muted-foreground mb-2">Flujo de orden de compra</p>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="rounded-md bg-warning/20 text-warning-foreground border border-warning/30 px-2 py-1 text-xs font-medium">
            Pendiente Pago
          </span>
          <ArrowRight className="h-3 w-3 text-muted-foreground" />
          <span className="rounded-md bg-accent/20 text-accent-foreground border border-accent/30 px-2 py-1 text-xs font-medium">
            Verificar Pago
          </span>
          <ArrowRight className="h-3 w-3 text-muted-foreground" />
          <span className="rounded-md bg-primary/20 text-primary-foreground border border-primary/30 px-2 py-1 text-xs font-medium">
            Liberar Token
          </span>
          <ArrowRight className="h-3 w-3 text-muted-foreground" />
          <span className="rounded-md bg-success/20 text-success-foreground border border-success/30 px-2 py-1 text-xs font-medium">
            Completado
          </span>
        </div>
      </div>

      {/* Orders list */}
      {sortedOrders.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">
          No hay órdenes de compra registradas
        </p>
      ) : (
        <div className="space-y-4">
          {sortedOrders.map((order) => {
            const isOpen = openOrders.has(order.id)
            const orderSales = getSalesForOrder(order)

            return (
              <Collapsible
                key={order.id}
                open={isOpen}
                onOpenChange={() => toggleOrder(order.id)}
              >
                <Card>
                  <CardHeader className="p-4">
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center justify-between cursor-pointer">
                        {/* Left side */}
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-foreground">
                            {order.id}
                          </span>
                          <Badge variant="outline">{order.tokenType}</Badge>
                          <span className="text-sm text-muted-foreground">
                            {order.comprador}
                          </span>
                        </div>

                        {/* Center */}
                        <div className="flex items-center gap-4">
                          <span className="font-semibold text-foreground">
                            {formatCurrency(order.totalPrice)}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {order.totalQuantity} unidades
                          </span>
                        </div>

                        {/* Right side */}
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              order.paymentStatus === "PENDIENTE_PAGO"
                                ? "warning"
                                : "accent"
                            }
                          >
                            {order.paymentStatus === "PENDIENTE_PAGO"
                              ? "Pendiente Pago"
                              : "Verificado"}
                          </Badge>
                          <Badge
                            variant={
                              order.deliveryStatus === "PENDIENTE"
                                ? "warning"
                                : "success"
                            }
                          >
                            {order.deliveryStatus === "PENDIENTE"
                              ? "Pendiente Entrega"
                              : "Entregado"}
                          </Badge>

                          {hasActions(order) && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {order.paymentStatus === "PENDIENTE_PAGO" && (
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      verifyPayment(order.id)
                                    }}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Verificar Pago
                                  </DropdownMenuItem>
                                )}
                                {order.paymentStatus === "VERIFICADO" &&
                                  order.deliveryStatus === "PENDIENTE" && (
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        deliverOrder(order.id)
                                      }}
                                    >
                                      <Package className="h-4 w-4 mr-2" />
                                      Liberar Token
                                    </DropdownMenuItem>
                                  )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}

                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                    </CollapsibleTrigger>
                  </CardHeader>

                  <CollapsibleContent>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>ID Venta</TableHead>
                            <TableHead>Publicación</TableHead>
                            <TableHead>Vendedor</TableHead>
                            <TableHead>Cantidad</TableHead>
                            <TableHead>Precio/u</TableHead>
                            <TableHead>Subtotal</TableHead>
                            <TableHead>Estado</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {orderSales.map((sale) => (
                            <TableRow key={sale.id}>
                              <TableCell className="font-mono">
                                {sale.id}
                              </TableCell>
                              <TableCell>{sale.listingId}</TableCell>
                              <TableCell>{sale.vendedor}</TableCell>
                              <TableCell>{sale.quantity}</TableCell>
                              <TableCell>
                                {formatCurrency(sale.pricePerUnit)}
                              </TableCell>
                              <TableCell>
                                {formatCurrency(sale.subtotal)}
                              </TableCell>
                              <TableCell>
                                <Badge variant={getSaleStatusVariant(sale.status)}>
                                  {SALE_STATUS_LABELS[sale.status]}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            )
          })}
        </div>
      )}
    </div>
  )
}

export { PurchasesTab }
