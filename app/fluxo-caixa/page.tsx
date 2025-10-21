"use client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, TrendingUp, TrendingDown, DollarSign } from "lucide-react"
import Link from "next/link"
import { useAppStore } from "@/lib/store"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function FluxoCaixaPage() {
  const { pedidos, contasPagar, contasReceber } = useAppStore()

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  // Calcular totais
  const totalEntradas = pedidos.filter((p) => p.status === "pago").reduce((acc, p) => acc + p.total, 0)
  const totalSaidas = contasPagar.filter((c) => c.status === "pago").reduce((acc, c) => acc + c.valor, 0)
  const saldoAtual = totalEntradas - totalSaidas

  // Combinar todas as movimentações
  const movimentacoes = [
    ...pedidos
      .filter((p) => p.status === "pago")
      .map((p) => ({
        id: `pedido-${p.id}`,
        tipo: "entrada" as const,
        descricao: `Venda ${p.numero_pedido}`,
        valor: p.total,
        data: p.created_at,
      })),
    ...contasPagar
      .filter((c) => c.status === "pago")
      .map((c) => ({
        id: `pagar-${c.id}`,
        tipo: "saida" as const,
        descricao: c.descricao,
        valor: c.valor,
        data: c.data_pagamento || c.created_at,
      })),
  ].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center gap-4">
          <Link href="/">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Fluxo de Caixa</h1>
            <p className="text-slate-600">Visualize todas as entradas e saídas</p>
          </div>
        </div>

        {/* Cards de Resumo */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="border-green-500 bg-green-50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700 font-medium">Total Entradas</p>
                  <p className="text-2xl font-bold text-green-800">{formatCurrency(totalEntradas)}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-500 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-700 font-medium">Total Saídas</p>
                  <p className="text-2xl font-bold text-red-800">{formatCurrency(totalSaidas)}</p>
                </div>
                <TrendingDown className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card
            className={`border-${saldoAtual >= 0 ? "blue" : "amber"}-500 bg-${saldoAtual >= 0 ? "blue" : "amber"}-50`}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm text-${saldoAtual >= 0 ? "blue" : "amber"}-700 font-medium`}>Saldo</p>
                  <p className={`text-2xl font-bold text-${saldoAtual >= 0 ? "blue" : "amber"}-800`}>
                    {formatCurrency(saldoAtual)}
                  </p>
                </div>
                <DollarSign className={`h-8 w-8 text-${saldoAtual >= 0 ? "blue" : "amber"}-600`} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabela de Movimentações */}
        <Card>
          <CardHeader>
            <CardTitle>Movimentações</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movimentacoes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-slate-500">
                        Nenhuma movimentação registrada
                      </TableCell>
                    </TableRow>
                  ) : (
                    movimentacoes.map((mov) => (
                      <TableRow key={mov.id}>
                        <TableCell>{format(new Date(mov.data), "dd/MM/yyyy HH:mm", { locale: ptBR })}</TableCell>
                        <TableCell className="font-medium">{mov.descricao}</TableCell>
                        <TableCell>
                          <Badge variant={mov.tipo === "entrada" ? "default" : "destructive"}>
                            {mov.tipo === "entrada" ? (
                              <>
                                <TrendingUp className="h-3 w-3 mr-1" />
                                Entrada
                              </>
                            ) : (
                              <>
                                <TrendingDown className="h-3 w-3 mr-1" />
                                Saída
                              </>
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell
                          className={`text-right font-semibold ${mov.tipo === "entrada" ? "text-green-600" : "text-red-600"}`}
                        >
                          {mov.tipo === "entrada" ? "+" : "-"}
                          {formatCurrency(mov.valor)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
