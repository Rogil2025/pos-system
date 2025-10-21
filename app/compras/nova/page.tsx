"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Search, Plus, Trash2, ShoppingBag } from "lucide-react"
import Link from "next/link"
import { useAppStore } from "@/lib/store"
import type { Produto } from "@/lib/db"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"

interface CompraItem {
  produto: Produto
  quantidade: number
  preco_unitario: number
  subtotal: number
}

export default function NovaCompraPage() {
  const { produtos, addCompra, updateProduto } = useAppStore()
  const [searchTerm, setSearchTerm] = useState("")
  const [carrinho, setCarrinho] = useState<CompraItem[]>([])
  const [fornecedor, setFornecedor] = useState("")
  const [descontoGeral, setDescontoGeral] = useState(0)
  const [observacoes, setObservacoes] = useState("")
  const [dialogProdutosOpen, setDialogProdutosOpen] = useState(false)

  const produtosAtivos = produtos.filter((p) => p.ativo && p.tipo === "produto")
  const produtosFiltrados = produtosAtivos.filter(
    (p) =>
      p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.codigo?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const adicionarAoCarrinho = (produto: Produto) => {
    const itemExistente = carrinho.find((item) => item.produto.id === produto.id)

    if (itemExistente) {
      setCarrinho(
        carrinho.map((item) =>
          item.produto.id === produto.id
            ? {
                ...item,
                quantidade: item.quantidade + 1,
                subtotal: (item.quantidade + 1) * item.preco_unitario,
              }
            : item,
        ),
      )
    } else {
      setCarrinho([
        ...carrinho,
        {
          produto,
          quantidade: 1,
          preco_unitario: produto.preco_custo || produto.preco_venda,
          subtotal: produto.preco_custo || produto.preco_venda,
        },
      ])
    }
    setDialogProdutosOpen(false)
    toast.success(`${produto.nome} adicionado ao carrinho`)
  }

  const removerDoCarrinho = (produtoId: number) => {
    setCarrinho(carrinho.filter((item) => item.produto.id !== produtoId))
    toast.info("Item removido do carrinho")
  }

  const atualizarQuantidade = (produtoId: number, quantidade: number) => {
    if (quantidade <= 0) {
      removerDoCarrinho(produtoId)
      return
    }

    setCarrinho(
      carrinho.map((item) =>
        item.produto.id === produtoId
          ? {
              ...item,
              quantidade,
              subtotal: quantidade * item.preco_unitario,
            }
          : item,
      ),
    )
  }

  const atualizarPrecoUnitario = (produtoId: number, preco: number) => {
    setCarrinho(
      carrinho.map((item) =>
        item.produto.id === produtoId
          ? {
              ...item,
              preco_unitario: preco,
              subtotal: item.quantidade * preco,
            }
          : item,
      ),
    )
  }

  const calcularSubtotal = () => {
    return carrinho.reduce((acc, item) => acc + item.subtotal, 0)
  }

  const calcularTotal = () => {
    return calcularSubtotal() - descontoGeral
  }

  const finalizarCompra = () => {
    if (carrinho.length === 0) {
      toast.error("Adicione itens ao carrinho")
      return
    }

    const numeroCompra = `COMP-${Date.now()}`
    const novaCompra = {
      id: Date.now(),
      numero_compra: numeroCompra,
      fornecedor: fornecedor || undefined,
      subtotal: calcularSubtotal(),
      desconto: descontoGeral,
      total: calcularTotal(),
      status: "pago" as const,
      data_compra: new Date(),
      observacoes: observacoes || undefined,
      created_at: new Date(),
    }

    addCompra(novaCompra)

    // Atualizar estoque dos produtos
    carrinho.forEach((item) => {
      updateProduto(item.produto.id, {
        estoque_atual: item.produto.estoque_atual + item.quantidade,
        preco_custo: item.preco_unitario,
        updated_at: new Date(),
      })
    })

    // Limpar formulário
    setCarrinho([])
    setFornecedor("")
    setDescontoGeral(0)
    setObservacoes("")

    toast.success("Compra finalizada com sucesso!", {
      description: `Número: ${numeroCompra}`,
    })
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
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
            <h1 className="text-3xl font-bold text-slate-800">Nova Compra</h1>
            <p className="text-slate-600">Registrar compra e reabastecer estoque</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Coluna Esquerda - Produtos */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5" />
                  Produtos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Dialog open={dialogProdutosOpen} onOpenChange={setDialogProdutosOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full mb-4 bg-emerald-600 hover:bg-emerald-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Adicionar Produto
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl max-h-[80vh]">
                    <DialogHeader>
                      <DialogTitle>Selecionar Produto</DialogTitle>
                      <DialogDescription>Clique em um produto para adicionar à compra</DialogDescription>
                    </DialogHeader>

                    <div className="relative mb-4">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                      <Input
                        placeholder="Buscar produtos..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>

                    <ScrollArea className="h-[400px] pr-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {produtosFiltrados.map((produto) => (
                          <Card
                            key={produto.id}
                            className="cursor-pointer hover:border-emerald-500 transition-colors"
                            onClick={() => adicionarAoCarrinho(produto)}
                          >
                            <CardContent className="p-4">
                              <div className="flex justify-between items-start mb-2">
                                <div className="flex-1">
                                  <h4 className="font-semibold text-sm">{produto.nome}</h4>
                                  {produto.codigo && <p className="text-xs text-slate-500">{produto.codigo}</p>}
                                </div>
                                <span className="text-emerald-600 font-bold text-sm">
                                  {formatCurrency(produto.preco_custo || produto.preco_venda)}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500">
                                Estoque atual: {produto.estoque_atual} {produto.unidade}
                              </p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </ScrollArea>
                  </DialogContent>
                </Dialog>

                {/* Carrinho */}
                <div className="space-y-3">
                  {carrinho.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <ShoppingBag className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>Carrinho vazio</p>
                      <p className="text-sm">Adicione produtos para começar</p>
                    </div>
                  ) : (
                    carrinho.map((item) => (
                      <Card key={item.produto.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="flex-1">
                              <h4 className="font-semibold">{item.produto.nome}</h4>
                              <p className="text-sm text-slate-600">
                                Estoque atual: {item.produto.estoque_atual} {item.produto.unidade}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removerDoCarrinho(item.produto.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>

                          <div className="grid grid-cols-3 gap-2 mt-3">
                            <div>
                              <Label className="text-xs">Quantidade</Label>
                              <Input
                                type="number"
                                min="1"
                                value={item.quantidade}
                                onChange={(e) => atualizarQuantidade(item.produto.id, Number.parseInt(e.target.value))}
                                className="h-9"
                              />
                            </div>
                            <div>
                              <Label className="text-xs">Preço Unit.</Label>
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.preco_unitario}
                                onChange={(e) =>
                                  atualizarPrecoUnitario(item.produto.id, Number.parseFloat(e.target.value) || 0)
                                }
                                className="h-9"
                              />
                            </div>
                            <div>
                              <Label className="text-xs">Subtotal</Label>
                              <div className="h-9 flex items-center font-semibold text-emerald-600">
                                {formatCurrency(item.subtotal)}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Coluna Direita - Resumo */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Resumo da Compra</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Fornecedor</Label>
                  <Input
                    value={fornecedor}
                    onChange={(e) => setFornecedor(e.target.value)}
                    placeholder="Nome do fornecedor"
                  />
                </div>

                <div>
                  <Label>Desconto</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={descontoGeral}
                    onChange={(e) => setDescontoGeral(Number.parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <Label>Observações</Label>
                  <Input
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    placeholder="Observações da compra"
                  />
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Subtotal:</span>
                    <span className="font-medium">{formatCurrency(calcularSubtotal())}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Desconto:</span>
                    <span className="font-medium text-red-600">-{formatCurrency(descontoGeral)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span className="text-emerald-600">{formatCurrency(calcularTotal())}</span>
                  </div>
                </div>

                <Button onClick={finalizarCompra} className="w-full bg-emerald-600 hover:bg-emerald-700" size="lg">
                  Finalizar Compra
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
