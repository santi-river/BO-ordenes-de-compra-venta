"use client"

import { useState } from "react"
import { useStore } from "@/lib/store"
import { TokenType, TOKEN_PRICES } from "@/lib/types"
import { formatCurrency } from "@/lib/utils"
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ShoppingCart, User } from "lucide-react"

function MarketplaceTab() {
  const { listings, purchaseTokens } = useStore()
  const [selectedToken, setSelectedToken] = useState<TokenType | null>(null)
  const [purchaseQuantity, setPurchaseQuantity] = useState<number>(1)

  // Aggregate available tokens by tokenType from ACTIVO listings
  const availableByType = listings.reduce<Record<string, number>>((acc, listing) => {
    if (listing.status === "ACTIVO") {
      const available = listing.quantity - listing.quantitySold
      if (available > 0) {
        acc[listing.tokenType] = (acc[listing.tokenType] || 0) + available
      }
    }
    return acc
  }, {})

  const tokenEntries = (Object.keys(availableByType) as TokenType[]).map((tokenType) => ({
    tokenType,
    available: availableByType[tokenType],
    price: TOKEN_PRICES[tokenType],
  }))

  const selectedAvailable = selectedToken ? (availableByType[selectedToken] || 0) : 0
  const selectedPrice = selectedToken ? TOKEN_PRICES[selectedToken] : 0

  const handleOpenDialog = (tokenType: TokenType) => {
    setSelectedToken(tokenType)
    setPurchaseQuantity(1)
  }

  const handleCloseDialog = () => {
    setSelectedToken(null)
    setPurchaseQuantity(1)
  }

  const handleConfirmPurchase = () => {
    if (selectedToken && purchaseQuantity > 0) {
      purchaseTokens(selectedToken, purchaseQuantity, "Juan Empresa")
      handleCloseDialog()
    }
  }

  return (
    <div className="space-y-6">
      {/* Header area */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Mercado de Tokens</h2>
        <Badge variant="outline" className="flex items-center gap-2">
          <User className="h-4 w-4" />
          Comprando como: Juan Empresa
        </Badge>
      </div>

      {/* Token availability table */}
      <Card>
        <CardHeader>
          <CardTitle>Tokens Disponibles</CardTitle>
        </CardHeader>
        <CardContent>
          {tokenEntries.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No hay tokens disponibles en este momento
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Token</TableHead>
                  <TableHead>Disponibles</TableHead>
                  <TableHead>Precio Unitario</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tokenEntries.map((entry) => (
                  <TableRow key={entry.tokenType}>
                    <TableCell className="font-medium">{entry.tokenType}</TableCell>
                    <TableCell>{entry.available}</TableCell>
                    <TableCell>{formatCurrency(entry.price)}</TableCell>
                    <TableCell>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleOpenDialog(entry.tokenType)}
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Comprar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Purchase Dialog */}
      <Dialog open={selectedToken !== null} onOpenChange={(open) => { if (!open) handleCloseDialog() }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Comprar {selectedToken}</DialogTitle>
            <DialogDescription>
              Precio por unidad: {formatCurrency(selectedPrice)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label htmlFor="purchase-quantity" className="text-sm font-medium text-foreground">
                Cantidad
              </label>
              <Input
                id="purchase-quantity"
                type="number"
                min={1}
                max={selectedAvailable}
                value={purchaseQuantity}
                onChange={(e) => setPurchaseQuantity(Math.max(1, Math.min(selectedAvailable, Number(e.target.value))))}
              />
            </div>
            <p className="text-sm font-medium text-foreground">
              Total: {formatCurrency(purchaseQuantity * selectedPrice)}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancelar
            </Button>
            <Button variant="default" onClick={handleConfirmPurchase}>
              Confirmar Compra
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export { MarketplaceTab }
