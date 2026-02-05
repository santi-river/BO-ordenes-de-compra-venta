"use client"

import { useStore } from "@/lib/store"
import type {
  Listing,
  Sale,
  PurchaseOrder,
  ListingStatus,
  SaleStatus,
} from "@/lib/types"
import { LISTING_STATUS_LABELS, SALE_STATUS_LABELS } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import {
  BarChart3,
  ClipboardList,
  DollarSign,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"

type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "success"
  | "warning"
  | "accent"

function getBadgeVariant(
  status: ListingStatus | SaleStatus | string
): BadgeVariant {
  switch (status) {
    case "ACTIVO":
    case "COMPLETADO":
    case "VERIFICADO":
      return "success"
    case "PENDIENTE_APROBACION":
    case "PENDIENTE_PAGO":
    case "PENDIENTE_PAGO_VENDEDOR":
    case "PENDIENTE":
      return "warning"
    case "ELIMINADO":
    case "RECHAZADO":
      return "destructive"
    case "AGOTADO":
      return "accent"
    case "PAUSADO":
      return "secondary"
    case "PAGADO":
    case "ENTREGADO":
      return "default"
    default:
      return "outline"
  }
}

interface PendingTask {
  tipo: string
  descripcion: string
  referencia: string
  badgeVariant: BadgeVariant
}

function DashboardTab() {
  const { listings, sales, orders } = useStore()

  // --- Metric calculations ---

  const activeListingsCount = listings.filter(
    (l) => l.status === "ACTIVO"
  ).length

  const pendingOrdersCount = orders.filter(
    (o) => o.paymentStatus === "PENDIENTE_PAGO"
  ).length

  const pendingSellerPayments = sales
    .filter((s) => s.status === "PENDIENTE_PAGO_VENDEDOR")
    .reduce((sum, s) => sum + s.subtotal, 0)

  const totalSold = orders.reduce((sum, o) => sum + o.totalPrice, 0)

  // --- Pending tasks ---

  const pendingTasks: PendingTask[] = []

  listings
    .filter((l) => l.status === "PENDIENTE_APROBACION")
    .forEach((l) => {
      pendingTasks.push({
        tipo: "Publicaci\u00f3n",
        descripcion: `Aprobar publicaci\u00f3n ${l.id} de ${l.vendedor}`,
        referencia: l.id,
        badgeVariant: "warning",
      })
    })

  orders
    .filter((o) => o.paymentStatus === "PENDIENTE_PAGO")
    .forEach((o) => {
      pendingTasks.push({
        tipo: "Pago",
        descripcion: `Verificar pago de orden ${o.id}`,
        referencia: o.id,
        badgeVariant: "warning",
      })
    })

  orders
    .filter(
      (o) =>
        o.paymentStatus === "VERIFICADO" && o.deliveryStatus === "PENDIENTE"
    )
    .forEach((o) => {
      pendingTasks.push({
        tipo: "Entrega",
        descripcion: `Entregar orden ${o.id}`,
        referencia: o.id,
        badgeVariant: "warning",
      })
    })

  sales
    .filter((s) => s.status === "PENDIENTE_PAGO_VENDEDOR")
    .forEach((s) => {
      pendingTasks.push({
        tipo: "Pago Vendedor",
        descripcion: `Pagar vendedor ${s.vendedor} - venta ${s.id}`,
        referencia: s.id,
        badgeVariant: "warning",
      })
    })

  // --- Completed activity ---

  const completedSales = sales.filter((s) => s.status === "COMPLETADO")

  // --- Status breakdowns ---

  const listingsByStatus: Record<string, number> = {}
  for (const l of listings) {
    listingsByStatus[l.status] = (listingsByStatus[l.status] || 0) + 1
  }

  const ordersByStatusCombo: Record<string, number> = {}
  for (const o of orders) {
    const key = `${o.paymentStatus} / ${o.deliveryStatus}`
    ordersByStatusCombo[key] = (ordersByStatusCombo[key] || 0) + 1
  }

  const salesByStatus: Record<string, number> = {}
  for (const s of sales) {
    salesByStatus[s.status] = (salesByStatus[s.status] || 0) + 1
  }

  return (
    <div className="space-y-6">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Publicaciones Activas
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeListingsCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              \u00d3rdenes Pendientes
            </CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingOrdersCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pagos a Vendedores
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(pendingSellerPayments)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Vendido</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalSold)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de Tareas Pendientes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Tareas Pendientes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No hay tareas pendientes
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Descripci\u00f3n</TableHead>
                  <TableHead>Referencia</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingTasks.map((task, idx) => (
                  <TableRow key={`${task.referencia}-${idx}`}>
                    <TableCell>
                      <Badge variant={task.badgeVariant}>{task.tipo}</Badge>
                    </TableCell>
                    <TableCell>{task.descripcion}</TableCell>
                    <TableCell className="font-mono text-sm">
                      {task.referencia}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Tabla de Actividad Completada */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" />
            Actividad Completada
          </CardTitle>
        </CardHeader>
        <CardContent>
          {completedSales.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No hay actividad completada
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Descripci\u00f3n</TableHead>
                  <TableHead className="text-right">Monto</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {completedSales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell>{formatDate(sale.createdAt)}</TableCell>
                    <TableCell>
                      Venta {sale.id} - {sale.vendedor} ({sale.quantity}{" "}
                      {sale.tokenType})
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(sale.subtotal)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Status Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Publicaciones por Estado */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Publicaciones por Estado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(listingsByStatus).map(([status, count]) => (
                <div
                  key={status}
                  className="flex items-center justify-between"
                >
                  <Badge variant={getBadgeVariant(status)}>
                    {LISTING_STATUS_LABELS[status as ListingStatus]}
                  </Badge>
                  <span className="text-sm font-medium">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Ordenes de Compra */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              \u00d3rdenes de Compra
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(ordersByStatusCombo).map(([combo, count]) => {
                const [paymentStatus] = combo.split(" / ")
                return (
                  <div
                    key={combo}
                    className="flex items-center justify-between"
                  >
                    <Badge variant={getBadgeVariant(paymentStatus)}>
                      {combo}
                    </Badge>
                    <span className="text-sm font-medium">{count}</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Ventas por Estado */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Ventas por Estado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(salesByStatus).map(([status, count]) => (
                <div
                  key={status}
                  className="flex items-center justify-between"
                >
                  <Badge variant={getBadgeVariant(status)}>
                    {SALE_STATUS_LABELS[status as SaleStatus]}
                  </Badge>
                  <span className="text-sm font-medium">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export { DashboardTab }
