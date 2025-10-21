"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, Edit, Trash2, ArrowLeft, CheckCircle, AlertCircle, Clock } from "lucide-react"
import Link from "next/link"
import { ContaReceberDialog } from "@/components/contas-receber/conta-receber-dialog"
import { useAppStore } from "@/lib/store"
import type { ContaReceber } from "@/lib/db"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { format, isPast, isToday } from "date-fns"
import { ptBR } from "date-fns/locale"
import { toast } from "sonner"

export default function ContasReceberPage() {
  const { contasReceber, updateContaReceber, clientes } = useAppStore()
  const [searchTerm, setSearchTerm] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingConta, setEditingConta] = useState<ContaReceber | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [contaToDelete, setContaToDelete] = useState<number | null>(null)
  const [filterStatus, setFilterStatus] = useState<"todas" | "pendente" | "recebido" | "vencido">("todas")

  const filteredContas = contasReceber.filter((conta) => {
    const cliente = clientes.find((c) => c.id === conta.cliente_id)
    const matchesSearch =
      conta.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cliente?.nome.toLowerCase().includes(searchTerm.toLowerCase())

    let matchesStatus = true
    if (filterStatus !== "todas") {
      matchesStatus = conta.status === filterStatus
    }

    return matchesSearch && matchesStatus
  })

  const contasVencidas = contasReceber.filter(
    (c) => c.status === "pendente" && isPast(new Date(c.data_vencimento)) && !isToday(new Date(c.data_vencimento)),
  )

  const contasVencemHoje = contasReceber.filter((c) => c.status === "pendente" && isToday(new Date(c.data_vencimento)))

  const totalPendente = contasReceber.filter((c) => c.status === "pendente").reduce((acc, c) => acc + c.valor, 0)

  const handleEdit = (conta: ContaReceber) => {
    setEditingConta(conta)
    setDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setContaToDelete(id)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (contaToDelete) {
      updateContaReceber(contaToDelete, { status: "cancelado" })
      setDeleteDialogOpen(false)
      setContaToDelete(null)
      toast.success("Conta cancelada")
    }
  }

  const marcarComoRecebido = (conta: ContaReceber) => {
    updateContaReceber(conta.id, {
      status: "recebido",
      data_recebimento: new Date(),
      updated_at: new Date(),
    })
    toast.success("Conta marcada como recebida")
  }

  const handleDialogClose = () => {
    setDialogOpen(false)
    setEditingConta(null)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const getStatusBadge = (conta: ContaReceber) => {
    if (conta.status === "recebido") {
      return (
        <Badge className="bg-green-100 text-green-800 border-green-300">
          <CheckCircle className="h-3 w-3 mr-1" />
          Recebido
        </Badge>
      )
    }

    if (conta.status === "cancelado") {
      return <Badge variant="secondary">Cancelado</Badge>
    }

    const vencimento = new Date(conta.data_vencimento)
    if (isPast(vencimento) && !isToday(vencimento)) {
      return (
        <Badge className="bg-red-100 text-red-800 border-red-300">
          <AlertCircle className="h-3 w-3 mr-1" />
          Vencido
        </Badge>
      )
    }

    if (isToday(vencimento)) {
      return (
        <Badge className="bg-amber-100 text-amber-800 border-amber-300">
          <Clock className="h-3 w-3 mr-1" />
          Vence Hoje
        </Badge>
      )
    }

    return <Badge variant="outline">Pendente</Badge>
  }

  const getClienteNome = (clienteId?: number) => {
    if (!clienteId) return "-"
    const cliente = clientes.find((c) => c.id === clienteId)
    return cliente?.nome || "-"
  }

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
            <h1 className="text-3xl font-bold text-slate-800">Contas a Receber</h1>
            <p className="text-slate-600">Gerencie suas receitas e recebimentos</p>
          </div>
        </div>

        {/* Alertas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="border-red-500 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-700 font-medium">Contas Vencidas</p>
                  <p className="text-2xl font-bold text-red-800">{contasVencidas.length}</p>
                </div>
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-500 bg-amber-50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-700 font-medium">Vencem Hoje</p>
                  <p className="text-2xl font-bold text-amber-800">{contasVencemHoje.length}</p>
                </div>
                <Clock className="h-8 w-8 text-amber-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-green-500 bg-green-50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700 font-medium">Total a Receber</p>
                  <p className="text-2xl font-bold text-green-800">{formatCurrency(totalPendente)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <CardTitle>Lista de Contas</CardTitle>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                  <Input
                    placeholder="Buscar contas..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button onClick={() => setDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Conta
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs
              value={filterStatus}
              onValueChange={(v) => setFilterStatus(v as typeof filterStatus)}
              className="mb-4"
            >
              <TabsList>
                <TabsTrigger value="todas">Todas</TabsTrigger>
                <TabsTrigger value="pendente">Pendentes</TabsTrigger>
                <TabsTrigger value="recebido">Recebidas</TabsTrigger>
                <TabsTrigger value="vencido">Vencidas</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Vencimento</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredContas.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                        {searchTerm ? "Nenhuma conta encontrada" : "Nenhuma conta cadastrada"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredContas.map((conta) => (
                      <TableRow key={conta.id}>
                        <TableCell className="font-medium">{conta.descricao}</TableCell>
                        <TableCell>{getClienteNome(conta.cliente_id)}</TableCell>
                        <TableCell>{format(new Date(conta.data_vencimento), "dd/MM/yyyy", { locale: ptBR })}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(conta.valor)}</TableCell>
                        <TableCell>{getStatusBadge(conta)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {conta.status === "pendente" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => marcarComoRecebido(conta)}
                                className="h-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Receber
                              </Button>
                            )}
                            <Button variant="outline" size="icon" onClick={() => handleEdit(conta)} className="h-8 w-8">
                              <Edit className="h-4 w-4" />
                            </Button>
                            {conta.status !== "cancelado" && (
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleDelete(conta.id)}
                                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <ContaReceberDialog open={dialogOpen} onOpenChange={handleDialogClose} conta={editingConta} />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancelar conta</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja cancelar esta conta? Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Voltar</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                Cancelar Conta
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}

function DollarSign(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" x2="12" y1="2" y2="22" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  )
}
