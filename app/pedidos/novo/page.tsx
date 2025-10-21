"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Search, X, Package, User, ShoppingBag, Star, Plus, Trash2, ArrowLeft } from "lucide-react"
import { useAppStore } from "@/lib/store"
import type { Produto, Cliente, Pedido } from "@/lib/db"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { ReciboVenda } from "@/components/recibo-venda"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"

interface CarrinhoItem {
  produto: Produto
  quantidade: number
  desconto: number
  precoUnitario: number
  precoFinal: number
}

export default function NovoPedidoPage() {
  const router = useRouter()
  const { produtos, clientes, addPedido, caixaAtivo } = useAppStore()
  const [searchTerm, setSearchTerm] = useState("")
  const [searchMode, setSearchMode] = useState<"misto" | "exato">("misto")
  const [carrinho, setCarrinho] = useState<CarrinhoItem[]>([])
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(null)
  const [quantidade, setQuantidade] = useState(0)
  const [descontoItem, setDescontoItem] = useState(0)
  const [condicaoPreco, setCondicaoPreco] = useState(1)
  const [modoVenda, setModoVenda] = useState<"inteira" | "fracionada">("inteira")
  const [currentTime, setCurrentTime] = useState(new Date())
  const [activeTab, setActiveTab] = useState<"cliente" | "produtos" | "finalizacao" | "itens" | "adicionais">(
    "produtos",
  )

  const [clienteSelecionado, setClienteSelecionado] = useState<Cliente | null>(null)
  const [searchCliente, setSearchCliente] = useState("")
  const [formaPagamento, setFormaPagamento] = useState<string>("dinheiro")
  const [tipoPedido, setTipoPedido] = useState<"venda" | "orcamento" | "pre-pedido">("venda")
  const [showRecibo, setShowRecibo] = useState(false)
  const [pedidoFinalizado, setPedidoFinalizado] = useState<Pedido | null>(null)
  const [observacoes, setObservacoes] = useState("")

  const [clienteManual, setClienteManual] = useState({
    nome: "",
    cpf_cnpj: "",
    telefone: "",
    email: "",
  })
  const [enderecoEntrega, setEnderecoEntrega] = useState({
    endereco: "",
    complemento: "",
    cidade: "",
    quem_recebe: "",
    observacoes: "",
  })
  const [modoCliente, setModoCliente] = useState<"buscar" | "manual">("buscar")

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const produtosAtivos = produtos.filter((p) => p.ativo)
  const produtosFiltrados = produtosAtivos.filter((p) => {
    if (searchTerm.length < 3) return false

    if (searchMode === "exato") {
      return p.nome.toLowerCase() === searchTerm.toLowerCase() || p.codigo?.toLowerCase() === searchTerm.toLowerCase()
    } else {
      return (
        p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.codigo?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
  })

  const clientesFiltrados = clientes.filter((c) => {
    if (searchCliente.length < 2) return false
    return (
      c.nome.toLowerCase().includes(searchCliente.toLowerCase()) ||
      c.cpf_cnpj?.toLowerCase().includes(searchCliente.toLowerCase())
    )
  })

  const calcularPrecoFinal = () => {
    if (!produtoSelecionado) return 0
    const precoUnit = produtoSelecionado.preco_venda
    return quantidade * precoUnit - descontoItem
  }

  const adicionarItem = () => {
    if (!produtoSelecionado || quantidade <= 0) {
      toast.error("Selecione um produto e quantidade válida")
      return
    }

    const novoItem: CarrinhoItem = {
      produto: produtoSelecionado,
      quantidade,
      desconto: descontoItem,
      precoUnitario: produtoSelecionado.preco_venda,
      precoFinal: calcularPrecoFinal(),
    }

    setCarrinho([...carrinho, novoItem])

    // Limpar seleção
    setProdutoSelecionado(null)
    setQuantidade(0)
    setDescontoItem(0)
    setSearchTerm("")

    toast.success("Item adicionado ao carrinho")
  }

  const removerItem = (index: number) => {
    setCarrinho(carrinho.filter((_, i) => i !== index))
    toast.success("Item removido do carrinho")
  }

  const calcularTotais = () => {
    const bruto = carrinho.reduce((acc, item) => acc + item.quantidade * item.precoUnitario, 0)
    const desconto = carrinho.reduce((acc, item) => acc + item.desconto, 0)
    const total = bruto - desconto
    return { bruto, desconto, total }
  }

  const finalizarVenda = () => {
    if (carrinho.length === 0) {
      toast.error("Adicione itens ao carrinho antes de finalizar")
      return
    }

    if (!formaPagamento) {
      toast.error("Selecione uma forma de pagamento")
      return
    }

    const totais = calcularTotais()
    const numeroPedido = `${Date.now().toString().slice(-9)}`

    const novoPedido: Pedido = {
      id: Date.now(),
      numero_pedido: numeroPedido,
      cliente_id: clienteSelecionado?.id,
      caixa_id: caixaAtivo?.id,
      tipo: tipoPedido,
      subtotal: totais.bruto,
      desconto: totais.desconto,
      total: totais.total,
      forma_pagamento: formaPagamento,
      status: tipoPedido === "venda" ? "pago" : "pendente",
      observacoes,
      created_at: new Date(),
      updated_at: new Date(),
    }

    addPedido(novoPedido)
    setPedidoFinalizado(novoPedido)
    setShowRecibo(true)

    toast.success("Venda finalizada com sucesso!")
  }

  const limparVenda = () => {
    setCarrinho([])
    setClienteSelecionado(null)
    setFormaPagamento("dinheiro")
    setTipoPedido("venda")
    setObservacoes("")
    setPedidoFinalizado(null)
    setShowRecibo(false)
    setActiveTab("produtos")
    setClienteManual({ nome: "", cpf_cnpj: "", telefone: "", email: "" })
    setEnderecoEntrega({ endereco: "", complemento: "", cidade: "", quem_recebe: "", observacoes: "" })
  }

  const totais = calcularTotais()

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("pt-BR")
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      <header className="bg-[#6B7C3C] text-white py-4 px-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/")}
            className="text-white hover:bg-[#5A6A2C] gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold flex-1 text-center">Caixa Livre</h1>
          <div className="w-24"></div>
        </div>
      </header>

      <nav className="bg-white border-b flex items-center justify-between px-4">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("cliente")}
            className={`px-6 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === "cliente" ? "border-[#6B7C3C] bg-[#6B7C3C]/10" : "border-transparent hover:bg-gray-50"
            }`}
          >
            <User className="h-4 w-4" />
            <span className="text-sm font-medium">CLIENTE</span>
          </button>
          <button
            onClick={() => setActiveTab("produtos")}
            className={`px-6 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === "produtos"
                ? "border-[#8BA446] bg-[#8BA446] text-white"
                : "border-transparent hover:bg-gray-50"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="text-sm font-medium">PRODUTOS FUNCIONAIS</span>
          </button>
          <button
            onClick={() => setActiveTab("finalizacao")}
            className={`px-6 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === "finalizacao" ? "border-[#6B7C3C] bg-[#6B7C3C]/10" : "border-transparent hover:bg-gray-50"
            }`}
          >
            <Star className="h-4 w-4" />
            <span className="text-sm font-medium">FINALIZAÇÃO</span>
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("itens")}
            className={`px-6 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === "itens" ? "border-[#8BA446] bg-[#8BA446] text-white" : "border-transparent hover:bg-gray-50"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="text-sm font-medium">{carrinho.length} ITENS</span>
          </button>
          <button
            onClick={() => setActiveTab("adicionais")}
            className={`px-6 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === "adicionais" ? "border-[#6B7C3C] bg-[#6B7C3C]/10" : "border-transparent hover:bg-gray-50"
            }`}
          >
            <Plus className="h-4 w-4" />
            <span className="text-sm font-medium">0 ADICIONAIS</span>
          </button>
        </div>
      </nav>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-[420px] bg-[#8BA446] p-4 flex flex-col gap-4 overflow-y-auto">
          {activeTab === "cliente" && (
            <div className="space-y-4">
              <Card className="p-4 bg-white">
                <div className="flex gap-2 mb-4">
                  <Button
                    variant={modoCliente === "buscar" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setModoCliente("buscar")}
                    className="flex-1"
                  >
                    Buscar Cliente
                  </Button>
                  <Button
                    variant={modoCliente === "manual" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setModoCliente("manual")}
                    className="flex-1"
                  >
                    Adicionar Manual
                  </Button>
                </div>

                {modoCliente === "buscar" ? (
                  <>
                    <h3 className="font-semibold mb-3">Selecionar Cliente Cadastrado</h3>
                    <div className="relative mb-3">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Buscar cliente..."
                        value={searchCliente}
                        onChange={(e) => setSearchCliente(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mb-3">Digite pelo menos 2 caracteres</p>

                    {searchCliente.length >= 2 && (
                      <div className="space-y-2 max-h-[400px] overflow-y-auto">
                        {clientesFiltrados.map((cliente) => (
                          <Card
                            key={cliente.id}
                            className={`p-3 cursor-pointer transition-colors ${
                              clienteSelecionado?.id === cliente.id
                                ? "bg-[#6B7C3C] text-white"
                                : "bg-gray-50 hover:bg-gray-100"
                            }`}
                            onClick={() => {
                              setClienteSelecionado(cliente)
                              setClienteManual({ nome: "", cpf_cnpj: "", telefone: "", email: "" })
                              toast.success(`Cliente ${cliente.nome} selecionado`)
                            }}
                          >
                            <p className="font-medium">{cliente.nome}</p>
                            {cliente.cpf_cnpj && <p className="text-xs opacity-70">{cliente.cpf_cnpj}</p>}
                            {cliente.telefone && <p className="text-xs opacity-70">{cliente.telefone}</p>}
                          </Card>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <h3 className="font-semibold mb-3">Adicionar Cliente Manualmente</h3>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-sm">Nome *</Label>
                        <Input
                          placeholder="Nome do cliente"
                          value={clienteManual.nome}
                          onChange={(e) => setClienteManual({ ...clienteManual, nome: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label className="text-sm">CPF / CNPJ</Label>
                        <Input
                          placeholder="000.000.000-00"
                          value={clienteManual.cpf_cnpj}
                          onChange={(e) => setClienteManual({ ...clienteManual, cpf_cnpj: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Telefone</Label>
                        <Input
                          placeholder="(00) 00000-0000"
                          value={clienteManual.telefone}
                          onChange={(e) => setClienteManual({ ...clienteManual, telefone: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Email</Label>
                        <Input
                          placeholder="email@exemplo.com"
                          type="email"
                          value={clienteManual.email}
                          onChange={(e) => setClienteManual({ ...clienteManual, email: e.target.value })}
                        />
                      </div>
                      <Button
                        className="w-full"
                        onClick={() => {
                          if (!clienteManual.nome) {
                            toast.error("Nome é obrigatório")
                            return
                          }
                          setClienteSelecionado(null)
                          toast.success("Cliente manual adicionado")
                        }}
                      >
                        Confirmar Cliente
                      </Button>
                    </div>
                  </>
                )}
              </Card>

              <Card className="p-4 bg-white">
                <h3 className="font-semibold mb-3">Endereço de Entrega</h3>
                <div className="space-y-3">
                  <div>
                    <Label className="text-sm">Quem Recebe</Label>
                    <Input
                      placeholder="Nome de quem vai receber"
                      value={enderecoEntrega.quem_recebe}
                      onChange={(e) => setEnderecoEntrega({ ...enderecoEntrega, quem_recebe: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label className="text-sm">Endereço</Label>
                    <Input
                      placeholder="Rua, número"
                      value={enderecoEntrega.endereco}
                      onChange={(e) => setEnderecoEntrega({ ...enderecoEntrega, endereco: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-sm">Complemento</Label>
                      <Input
                        placeholder="Apto, bloco..."
                        value={enderecoEntrega.complemento}
                        onChange={(e) => setEnderecoEntrega({ ...enderecoEntrega, complemento: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label className="text-sm">Cidade</Label>
                      <Input
                        placeholder="Cidade"
                        value={enderecoEntrega.cidade}
                        onChange={(e) => setEnderecoEntrega({ ...enderecoEntrega, cidade: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm">Observações</Label>
                    <Textarea
                      placeholder="Observações sobre a entrega..."
                      value={enderecoEntrega.observacoes}
                      onChange={(e) => setEnderecoEntrega({ ...enderecoEntrega, observacoes: e.target.value })}
                      rows={3}
                    />
                  </div>
                </div>
              </Card>

              {(clienteSelecionado || clienteManual.nome) && (
                <Card className="p-4 bg-white">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold">Cliente Selecionado</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setClienteSelecionado(null)
                        setClienteManual({ nome: "", cpf_cnpj: "", telefone: "", email: "" })
                      }}
                      className="h-6 w-6 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{clienteSelecionado?.nome || clienteManual.nome}</p>
                    {(clienteSelecionado?.cpf_cnpj || clienteManual.cpf_cnpj) && (
                      <p className="text-gray-600">
                        CPF/CNPJ: {clienteSelecionado?.cpf_cnpj || clienteManual.cpf_cnpj}
                      </p>
                    )}
                    {(clienteSelecionado?.telefone || clienteManual.telefone) && (
                      <p className="text-gray-600">Tel: {clienteSelecionado?.telefone || clienteManual.telefone}</p>
                    )}
                  </div>
                </Card>
              )}
            </div>
          )}

          {activeTab === "produtos" && (
            <>
              {/* Botões superiores */}
              <div className="space-y-2">
                <Button className="w-full bg-[#6B7C3C] hover:bg-[#5A6A2C] text-white justify-start">
                  <ShoppingBag className="mr-2 h-4 w-4" />
                  PRODUTOS
                </Button>
                <Button variant="outline" className="w-full bg-white justify-start">
                  <Plus className="mr-2 h-4 w-4" />
                  ADICIONAIS DE VENDA
                </Button>
              </div>

              {/* Busca de produtos */}
              <Card className="p-4 bg-white">
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Busque por um produto"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-10"
                  />
                  {searchTerm && (
                    <button onClick={() => setSearchTerm("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                      <X className="h-4 w-4 text-gray-400" />
                    </button>
                  )}
                </div>

                <RadioGroup
                  value={searchMode}
                  onValueChange={(v) => setSearchMode(v as typeof searchMode)}
                  className="flex gap-4 mb-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="misto" id="misto" />
                    <Label htmlFor="misto" className="text-sm">
                      Misto
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="exato" id="exato" />
                    <Label htmlFor="exato" className="text-sm">
                      Exato
                    </Label>
                  </div>
                </RadioGroup>

                <p className="text-xs text-red-500">Digite pelo menos 3 caracteres</p>
              </Card>

              {/* Lista de produtos encontrados */}
              {searchTerm.length >= 3 && (
                <div className="space-y-2 max-h-[200px] overflow-y-auto">
                  {produtosFiltrados.map((produto) => (
                    <Card
                      key={produto.id}
                      className={`p-3 cursor-pointer transition-colors ${
                        produtoSelecionado?.id === produto.id ? "bg-[#6B7C3C] text-white" : "bg-white hover:bg-gray-50"
                      }`}
                      onClick={() => {
                        setProdutoSelecionado(produto)
                        setQuantidade(1)
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-sm">{produto.nome}</p>
                          {produto.codigo && <p className="text-xs opacity-70">{produto.codigo}</p>}
                        </div>
                        <p className="font-bold text-sm">{formatCurrency(produto.preco_venda)}</p>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* Card do produto selecionado */}
              {produtoSelecionado && (
                <Card className="p-4 bg-white">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Package className="h-8 w-8 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{produtoSelecionado.nome}</p>
                      <p className="text-xs text-gray-500">{produtoSelecionado.codigo}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <Label className="text-xs text-gray-600">Quantidade</Label>
                      <Input
                        type="number"
                        min="0"
                        step={modoVenda === "fracionada" ? "0.01" : "1"}
                        value={quantidade}
                        onChange={(e) => setQuantidade(Number.parseFloat(e.target.value) || 0)}
                        className="h-9 text-center font-bold"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-600">Preço unit. na condição {condicaoPreco}</Label>
                      <div className="h-9 flex items-center justify-center font-bold text-sm">
                        {formatCurrency(produtoSelecionado.preco_venda)}
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <Label className="text-xs text-gray-600">Valor do desconto</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={descontoItem}
                      onChange={(e) => setDescontoItem(Number.parseFloat(e.target.value) || 0)}
                      className="h-9 text-right"
                    />
                  </div>

                  <div className="mb-4">
                    <Label className="text-xs text-gray-600">Preço final</Label>
                    <div className="h-9 flex items-center justify-end font-bold text-lg text-[#6B7C3C]">
                      {formatCurrency(calcularPrecoFinal())}
                    </div>
                  </div>

                  <div className="flex gap-2 mb-3">
                    <Button variant="outline" size="sm" className="flex-1 text-xs bg-gray-100">
                      DESCONTOS
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs text-gray-600">Condição</Label>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full bg-[#8BA446] text-white hover:bg-[#7A9339] text-xs"
                      >
                        preço {condicaoPreco}
                      </Button>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-600">Modo de venda</Label>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full bg-[#8BA446] text-white hover:bg-[#7A9339] text-xs"
                        onClick={() => setModoVenda(modoVenda === "inteira" ? "fracionada" : "inteira")}
                      >
                        {modoVenda === "inteira" ? "Inteira" : "Fracionada"}
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              {/* Botões inferiores */}
              <div className="mt-auto space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    className="bg-white text-xs"
                    onClick={() => {
                      setProdutoSelecionado(null)
                      setQuantidade(0)
                      setDescontoItem(0)
                    }}
                  >
                    ESC CANCELAR
                  </Button>
                  <Button className="bg-[#6B7C3C] hover:bg-[#5A6A2C] text-white text-xs" onClick={adicionarItem}>
                    ENTER ADICIONAR
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    className="bg-[#FF8C00] hover:bg-[#E67E00] text-white text-xs"
                    onClick={() => setActiveTab("finalizacao")}
                    disabled={carrinho.length === 0}
                  >
                    FINALIZAR
                  </Button>
                  <Button
                    className="bg-[#FF6600] hover:bg-[#E65C00] text-white text-xs"
                    onClick={finalizarVenda}
                    disabled={carrinho.length === 0}
                  >
                    FINALIZAR RÁPIDO
                  </Button>
                </div>
              </div>
            </>
          )}

          {activeTab === "finalizacao" && (
            <div className="space-y-4">
              <Card className="p-4 bg-white">
                <h3 className="font-semibold mb-3">Finalizar Venda</h3>

                <div className="space-y-3">
                  <div>
                    <Label className="text-sm mb-2">Tipo de Pedido</Label>
                    <Select value={tipoPedido} onValueChange={(v: any) => setTipoPedido(v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="venda">Venda</SelectItem>
                        <SelectItem value="orcamento">Orçamento</SelectItem>
                        <SelectItem value="pre-pedido">Pré-pedido</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm mb-2">Forma de Pagamento</Label>
                    <Select value={formaPagamento} onValueChange={setFormaPagamento}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dinheiro">Dinheiro</SelectItem>
                        <SelectItem value="cartao-credito">Cartão de Crédito</SelectItem>
                        <SelectItem value="cartao-debito">Cartão de Débito</SelectItem>
                        <SelectItem value="pix">PIX</SelectItem>
                        <SelectItem value="boleto">Boleto</SelectItem>
                        <SelectItem value="credito-loja">Crédito da Loja</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm mb-2">Observações</Label>
                    <Textarea
                      placeholder="Observações sobre a venda..."
                      value={observacoes}
                      onChange={(e) => setObservacoes(e.target.value)}
                    />
                  </div>
                </div>
              </Card>

              <Card className="p-4 bg-white">
                <h3 className="font-semibold mb-3">Resumo da Venda</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Itens:</span>
                    <span className="font-medium">{carrinho.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-medium">{formatCurrency(totais.bruto)}</span>
                  </div>
                  <div className="flex justify-between text-red-600">
                    <span>Desconto:</span>
                    <span className="font-medium">{formatCurrency(totais.desconto)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total:</span>
                    <span>{formatCurrency(totais.total)}</span>
                  </div>
                </div>
              </Card>

              <Button
                className="w-full bg-[#6B7C3C] hover:bg-[#5A6A2C] text-white"
                onClick={finalizarVenda}
                disabled={carrinho.length === 0}
              >
                CONFIRMAR VENDA
              </Button>
            </div>
          )}

          {activeTab === "itens" && (
            <div className="space-y-4">
              <Card className="p-4 bg-white">
                <h3 className="font-semibold mb-3">Itens no Carrinho ({carrinho.length})</h3>

                {carrinho.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">Nenhum item adicionado</p>
                ) : (
                  <div className="space-y-2 max-h-[500px] overflow-y-auto">
                    {carrinho.map((item, index) => (
                      <Card key={index} className="p-3 bg-gray-50">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{item.produto.nome}</p>
                            <p className="text-xs text-gray-600">
                              {item.quantidade} x {formatCurrency(item.precoUnitario)}
                            </p>
                            {item.desconto > 0 && (
                              <p className="text-xs text-red-600">Desconto: {formatCurrency(item.desconto)}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-sm">{formatCurrency(item.precoFinal)}</p>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removerItem(index)}
                              className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}
        </aside>

        <main className="flex-1 bg-white p-8 flex flex-col">
          <div className="flex-1 flex items-center justify-center">
            <div className="text-right">
              <div className="text-4xl text-gray-300 font-light mb-2">{formatDate(currentTime)}</div>
              <div className="text-8xl font-bold tracking-wider">{formatTime(currentTime)}</div>
            </div>
          </div>

          <div className="border-t pt-6">
            <div className="grid grid-cols-2 gap-8 mb-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">R$ Bruto</p>
                <p className="text-3xl font-bold">{formatCurrency(totais.bruto)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">R$ Desconto</p>
                <p className="text-3xl font-bold text-red-600">{formatCurrency(totais.desconto)}</p>
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-sm text-gray-600 mb-2">Total da Venda</p>
              <p className="text-6xl font-bold text-right">{formatCurrency(totais.total)}</p>
            </div>
          </div>
        </main>
      </div>

      <Dialog open={showRecibo} onOpenChange={setShowRecibo}>
        <DialogContent className="max-w-[210mm] max-h-[90vh] overflow-y-auto p-0">
          {pedidoFinalizado && (
            <ReciboVenda
              pedido={pedidoFinalizado}
              cliente={clienteSelecionado || (clienteManual.nome ? ({ ...clienteManual, id: 0 } as Cliente) : null)}
              itens={carrinho}
              enderecoEntrega={enderecoEntrega}
              onClose={limparVenda}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
