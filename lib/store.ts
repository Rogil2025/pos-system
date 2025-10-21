// Store global usando Zustand para gerenciar estado da aplicação
import { create } from "zustand"
import type { Cliente, Produto, Caixa, Pedido, Compra, ContaPagar, ContaReceber, MovimentacaoCaixa } from "./db"

interface AppState {
  // Dados
  clientes: Cliente[]
  produtos: Produto[]
  caixas: Caixa[]
  pedidos: Pedido[]
  compras: Compra[]
  contasPagar: ContaPagar[]
  contasReceber: ContaReceber[]
  movimentacoes: MovimentacaoCaixa[]

  // Caixa ativo
  caixaAtivo: Caixa | null

  // Actions
  setClientes: (clientes: Cliente[]) => void
  addCliente: (cliente: Cliente) => void
  updateCliente: (id: number, cliente: Partial<Cliente>) => void
  deleteCliente: (id: number) => void

  setProdutos: (produtos: Produto[]) => void
  addProduto: (produto: Produto) => void
  updateProduto: (id: number, produto: Partial<Produto>) => void
  deleteProduto: (id: number) => void

  setCaixas: (caixas: Caixa[]) => void
  setCaixaAtivo: (caixa: Caixa | null) => void

  setPedidos: (pedidos: Pedido[]) => void
  addPedido: (pedido: Pedido) => void

  setCompras: (compras: Compra[]) => void
  addCompra: (compra: Compra) => void

  setContasPagar: (contas: ContaPagar[]) => void
  addContaPagar: (conta: ContaPagar) => void
  updateContaPagar: (id: number, conta: Partial<ContaPagar>) => void

  setContasReceber: (contas: ContaReceber[]) => void
  addContaReceber: (conta: ContaReceber) => void
  updateContaReceber: (id: number, conta: Partial<ContaReceber>) => void

  setMovimentacoes: (movimentacoes: MovimentacaoCaixa[]) => void
  addMovimentacao: (movimentacao: MovimentacaoCaixa) => void
}

export const useAppStore = create<AppState>((set) => ({
  clientes: [],
  produtos: [],
  caixas: [],
  pedidos: [],
  compras: [],
  contasPagar: [],
  contasReceber: [],
  movimentacoes: [],
  caixaAtivo: null,

  setClientes: (clientes) => set({ clientes }),
  addCliente: (cliente) => set((state) => ({ clientes: [...state.clientes, cliente] })),
  updateCliente: (id, cliente) =>
    set((state) => ({
      clientes: state.clientes.map((c) => (c.id === id ? { ...c, ...cliente } : c)),
    })),
  deleteCliente: (id) =>
    set((state) => ({
      clientes: state.clientes.filter((c) => c.id !== id),
    })),

  setProdutos: (produtos) => set({ produtos }),
  addProduto: (produto) => set((state) => ({ produtos: [...state.produtos, produto] })),
  updateProduto: (id, produto) =>
    set((state) => ({
      produtos: state.produtos.map((p) => (p.id === id ? { ...p, ...produto } : p)),
    })),
  deleteProduto: (id) =>
    set((state) => ({
      produtos: state.produtos.filter((p) => p.id !== id),
    })),

  setCaixas: (caixas) => set({ caixas }),
  setCaixaAtivo: (caixaAtivo) => set({ caixaAtivo }),

  setPedidos: (pedidos) => set({ pedidos }),
  addPedido: (pedido) => set((state) => ({ pedidos: [...state.pedidos, pedido] })),

  setCompras: (compras) => set({ compras }),
  addCompra: (compra) => set((state) => ({ compras: [...state.compras, compra] })),

  setContasPagar: (contasPagar) => set({ contasPagar }),
  addContaPagar: (conta) => set((state) => ({ contasPagar: [...state.contasPagar, conta] })),
  updateContaPagar: (id, conta) =>
    set((state) => ({
      contasPagar: state.contasPagar.map((c) => (c.id === id ? { ...c, ...conta } : c)),
    })),

  setContasReceber: (contasReceber) => set({ contasReceber }),
  addContaReceber: (conta) => set((state) => ({ contasReceber: [...state.contasReceber, conta] })),
  updateContaReceber: (id, conta) =>
    set((state) => ({
      contasReceber: state.contasReceber.map((c) => (c.id === id ? { ...c, ...conta } : c)),
    })),

  setMovimentacoes: (movimentacoes) => set({ movimentacoes }),
  addMovimentacao: (movimentacao) =>
    set((state) => ({
      movimentacoes: [...state.movimentacoes, movimentacao],
    })),
}))
