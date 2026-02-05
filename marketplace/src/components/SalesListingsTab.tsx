"use client"

import { useState } from "react"
import { useStore } from "@/lib/store"
import { LISTING_STATUS_LABELS, SALE_STATUS_LABELS, type ListingStatus, type SaleStatus } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Pause,
  Play,
  Trash2,
  DollarSign,
  ArrowRight,
} from "lucide-react"

const listingBadgeVariant: Record<ListingStatus, "success" | "warning" | "secondary" | "destructive" | "accent"> = {
  ACTIVO: "success",
  PENDIENTE_APROBACION: "warning",
  PAUSADO: "secondary",
  RECHAZADO: "destructive",
  ELIMINADO: "destructive",
  AGOTADO: "accent",
}

const saleBadgeVariant: Record<SaleStatus, "success" | "warning" | "default"> = {
  PENDIENTE_PAGO: "warning",
  PAGADO: "default",
  ENTREGADO: "default",
  PENDIENTE_PAGO_VENDEDOR: "warning",
  COMPLETADO: "success",
}

function SalesListingsTab() {
  const {
    listings,
    sales,
    approveListing,
    rejectListing,
    pauseListing,
    reactivateListing,
    deleteListing,
    paySeller,
  } = useStore()

  const sortedListings = [...listings].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  )

  const pendingPaymentCount = sales.filter(
    (s) => s.status === "PENDIENTE_PAGO_VENDEDOR"
  ).length

  const pendingPaymentSales = sales.filter(
    (s) => s.status === "PENDIENTE_PAGO_VENDEDOR"
  )

  return (
    <Tabs defaultValue="publicaciones" className="space-y-4">
      <TabsList>
        <TabsTrigger value="publicaciones">Publicaciones</TabsTrigger>
        <TabsTrigger value="pagos" className="flex items-center gap-2">
          Pagos Vendedores
          {pendingPaymentCount > 0 && (
            <Badge variant="warning" className="ml-1 px-1.5 py-0.5 text-[10px]">
              {pendingPaymentCount}
            </Badge>
          )}
        </TabsTrigger>
      </TabsList>

      {/* Sub-tab 1: Publicaciones */}
      <TabsContent value="publicaciones">
        <Card>
          <CardHeader>
            <CardTitle>Gestión de Publicaciones</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Vendedor</TableHead>
                  <TableHead>Token</TableHead>
                  <TableHead>Precio/u</TableHead>
                  <TableHead>Cantidad</TableHead>
                  <TableHead>Vendidos</TableHead>
                  <TableHead>Disponibles</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedListings.map((listing) => (
                  <TableRow key={listing.id}>
                    <TableCell className="font-medium">{listing.id}</TableCell>
                    <TableCell>{listing.vendedor}</TableCell>
                    <TableCell>{listing.tokenType}</TableCell>
                    <TableCell>{formatCurrency(listing.pricePerUnit)}</TableCell>
                    <TableCell>{listing.quantity}</TableCell>
                    <TableCell>{listing.quantitySold}</TableCell>
                    <TableCell>{listing.quantity - listing.quantitySold}</TableCell>
                    <TableCell>
                      <Badge variant={listingBadgeVariant[listing.status]}>
                        {LISTING_STATUS_LABELS[listing.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(listing.createdAt)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {listing.status === "PENDIENTE_APROBACION" && (
                            <>
                              <DropdownMenuItem onClick={() => approveListing(listing.id)}>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Aprobar
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => rejectListing(listing.id)}>
                                <XCircle className="mr-2 h-4 w-4" />
                                Rechazar
                              </DropdownMenuItem>
                            </>
                          )}
                          {listing.status === "ACTIVO" && (
                            <>
                              <DropdownMenuItem onClick={() => pauseListing(listing.id)}>
                                <Pause className="mr-2 h-4 w-4" />
                                Pausar
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => deleteListing(listing.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Eliminar
                              </DropdownMenuItem>
                            </>
                          )}
                          {listing.status === "PAUSADO" && (
                            <>
                              <DropdownMenuItem onClick={() => reactivateListing(listing.id)}>
                                <Play className="mr-2 h-4 w-4" />
                                Reactivar
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => deleteListing(listing.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Eliminar
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Sub-tab 2: Pagos Vendedores */}
      <TabsContent value="pagos" className="space-y-6">
        {/* Status flow diagram */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <div className="rounded-lg bg-warning/20 text-warning-foreground border border-warning/30 px-3 py-1.5 text-sm font-medium">
                Pendiente Pago
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div className="rounded-lg bg-primary/20 text-primary-foreground border border-primary/30 px-3 py-1.5 text-sm font-medium">
                Pagado
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div className="rounded-lg bg-primary/20 text-primary-foreground border border-primary/30 px-3 py-1.5 text-sm font-medium">
                Entregado
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div className="rounded-lg bg-warning/20 text-warning-foreground border border-warning/30 px-3 py-1.5 text-sm font-medium">
                Pago Vendedor Pend.
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div className="rounded-lg bg-success/20 text-success-foreground border border-success/30 px-3 py-1.5 text-sm font-medium">
                Completado
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ventas Pendientes de Pago al Vendedor */}
        <Card>
          <CardHeader>
            <CardTitle>Ventas Pendientes de Pago al Vendedor</CardTitle>
          </CardHeader>
          <CardContent>
            {pendingPaymentSales.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No hay pagos pendientes a vendedores
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID Venta</TableHead>
                    <TableHead>Orden</TableHead>
                    <TableHead>Publicación</TableHead>
                    <TableHead>Vendedor</TableHead>
                    <TableHead>Token</TableHead>
                    <TableHead>Cantidad</TableHead>
                    <TableHead>Subtotal</TableHead>
                    <TableHead>Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingPaymentSales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-medium">{sale.id}</TableCell>
                      <TableCell>{sale.orderId}</TableCell>
                      <TableCell>{sale.listingId}</TableCell>
                      <TableCell>{sale.vendedor}</TableCell>
                      <TableCell>{sale.tokenType}</TableCell>
                      <TableCell>{sale.quantity}</TableCell>
                      <TableCell>{formatCurrency(sale.subtotal)}</TableCell>
                      <TableCell>
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => paySeller(sale.id)}
                        >
                          <DollarSign className="mr-1 h-4 w-4" />
                          Pagar
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Historial de Ventas */}
        <Card>
          <CardHeader>
            <CardTitle>Historial de Ventas</CardTitle>
          </CardHeader>
          <CardContent>
            {sales.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No hay ventas registradas
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Orden</TableHead>
                    <TableHead>Publicación</TableHead>
                    <TableHead>Vendedor</TableHead>
                    <TableHead>Token</TableHead>
                    <TableHead>Cantidad</TableHead>
                    <TableHead>Subtotal</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-medium">{sale.id}</TableCell>
                      <TableCell>{sale.orderId}</TableCell>
                      <TableCell>{sale.listingId}</TableCell>
                      <TableCell>{sale.vendedor}</TableCell>
                      <TableCell>{sale.tokenType}</TableCell>
                      <TableCell>{sale.quantity}</TableCell>
                      <TableCell>{formatCurrency(sale.subtotal)}</TableCell>
                      <TableCell>
                        <Badge variant={saleBadgeVariant[sale.status]}>
                          {SALE_STATUS_LABELS[sale.status]}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

export { SalesListingsTab }
