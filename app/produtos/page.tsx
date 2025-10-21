"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, Edit, Trash2, ArrowLeft, Package, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { ProdutoDialog } from "@/components/produtos/produto-dialog"
import { getProdutos, deleteProduto as deleteProdutoAction } from "@/app/actions/produtos"
import { toast } from "sonner"
import type { Produto } from "@/lib/db"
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

export default function ProdutosPage() {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProduto, setEditingProduto] = useState<Produto | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [produtoToDelete, setProdutoToDelete] = useState<number | null>(null)
  const [filterType, setFilterType] = useState<"todos" | "produto" | "servico">("todos")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProdutos()
  }, [])

  const loadProdutos = async () => {
    setLoading(true)
    const result = await getProdutos()
    if (result.success && result.data) {
      setProdutos(result.data)
    }
    setLoading(false)
  }

  const filteredProdutos = produtos.filter((produto) => {
    const matchesSearch =
      produto.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      produto.codigo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      produto.descricao?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesType = filterType === "todos" || produto.tipo === filterType

    return matchesSearch && matchesType && produto.ativo
  })

  const estoquesBaixos = produtos.filter((p) => p.tipo === "produto" && p.estoque_atual <= p.estoque_minimo && p.ativo)

  const handleEdit = (produto: Produto) => {
    setEditingProduto(produto)
    setDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setProdutoToDelete(id)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (produtoToDelete) {
      const result = await deleteProdutoAction(produtoToDelete)
      if (result.success) {
        toast.success("Produto excluído com sucesso")
        await loadProdutos()
      } else {
        toast.error(result.message || "Erro ao excluir produto")
      }
      setDeleteDialogOpen(false)
      setProdutoToDelete(null)
    }
  }

  const handleDialogClose = async (shouldReload?: boolean) => {
    setDialogOpen(false)
    setEditingProduto(null)
    if (shouldReload) {
      await loadProdutos()
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Carregando produtos...</p>
        </div>
      </div>
    )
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
            <h1 className="text-3xl font-bold text-slate-800">Produtos e Serviços</h1>
            <p className="text-slate-600">Gerencie seu catálogo e estoque</p>
          </div>
        </div>

        {estoquesBaixos.length > 0 && (
          <Card className="mb-6 border-amber-500 bg-amber-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-800">
                <AlertTriangle className="h-5 w-5" />
                Alerta de Estoque Baixo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-amber-700 mb-2">
                {estoquesBaixos.length} produto(s) com estoque abaixo do mínimo:
              </p>
              <div className="flex flex-wrap gap-2">
                {estoquesBaixos.slice(0, 5).map((produto) => (
                  <Badge key={produto.id} variant="outline" className="border-amber-500 text-amber-700">
                    {produto.nome} ({produto.estoque_atual}/{produto.estoque_minimo})
                  </Badge>
                ))}
                {estoquesBaixos.length > 5 && (
                  <Badge variant="outline" className="border-amber-500 text-amber-700">
                    +{estoquesBaixos.length - 5} mais
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <CardTitle>Catálogo</CardTitle>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                  <Input
                    placeholder="Buscar produtos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button onClick={() => setDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Item
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={filterType} onValueChange={(v) => setFilterType(v as typeof filterType)} className="mb-4">
              <TabsList>
                <TabsTrigger value="todos">Todos</TabsTrigger>
                <TabsTrigger value="produto">Produtos</TabsTrigger>
                <TabsTrigger value="servico">Serviços</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Nome</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="text-right">Preço Custo</TableHead>
                    <TableHead className="text-right">Preço Venda</TableHead>
                    <TableHead className="text-center">Estoque</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProdutos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                        {searchTerm ? "Nenhum item encontrado" : "Nenhum item cadastrado"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProdutos.map((produto) => (
                      <TableRow key={produto.id}>
                        <TableCell className="font-mono text-sm">{produto.codigo || "-"}</TableCell>
                        <TableCell className="font-medium">{produto.nome}</TableCell>
                        <TableCell>
                          <Badge variant={produto.tipo === "produto" ? "default" : "secondary"}>
                            {produto.tipo === "produto" ? (
                              <>
                                <Package className="h-3 w-3 mr-1" />
                                Produto
                              </>
                            ) : (
                              "Serviço"
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {produto.preco_custo ? formatCurrency(produto.preco_custo) : "-"}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(produto.preco_venda)}
                        </TableCell>
                        <TableCell className="text-center">
                          {produto.tipo === "produto" ? (
                            <span
                              className={
                                produto.estoque_atual <= produto.estoque_minimo ? "text-amber-600 font-semibold" : ""
                              }
                            >
                              {produto.estoque_atual} {produto.unidade || "un"}
                            </span>
                          ) : (
                            <span className="text-slate-400">N/A</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleEdit(produto)}
                              className="h-8 w-8"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleDelete(produto.id)}
                              className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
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

        <ProdutoDialog open={dialogOpen} onOpenChange={handleDialogClose} produto={editingProduto} />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}
