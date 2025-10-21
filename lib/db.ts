// Tipos TypeScript para o banco de dados

export interface Cliente {
  id: number
  nome: string
  cpf_cnpj?: string
  email?: string
  telefone?: string
  endereco?: string
  cidade?: string
  estado?: string
  cep?: string
  observacoes?: string
  created_at: Date
  updated_at: Date
}

export interface Produto {
  id: number
  codigo?: string
  nome: string
  descricao?: string
  tipo: "produto" | "servico"
  cor?: string // Adicionado campo cor
  preco_custo?: number
  preco_venda: number
  estoque_atual: number
  estoque_minimo: number
  unidade?: string
  ativo: boolean
  created_at: Date
  updated_at: Date
}

export interface Caixa {
  id: number
  nome: string
  saldo_inicial: number
  saldo_atual: number
  data_abertura?: Date
  data_fechamento?: Date
  status: "aberto" | "fechado"
  created_at: Date
}

export interface Pedido {
  id: number
  numero_pedido: string
  cliente_id?: number
  caixa_id?: number
  tipo: "venda" | "orcamento" | "pre-pedido"
  subtotal: number
  desconto: number
  total: number
  forma_pagamento?: string
  status: "pendente" | "pago" | "cancelado"
  observacoes?: string
  created_at: Date
  updated_at: Date
}

export interface PedidoItem {
  id: number
  pedido_id: number
  produto_id: number
  quantidade: number
  preco_unitario: number
  desconto: number
  subtotal: number
  created_at: Date
}

export interface Compra {
  id: number
  numero_compra: string
  fornecedor?: string
  subtotal: number
  desconto: number
  total: number
  forma_pagamento?: string
  status: "pendente" | "pago" | "cancelado"
  data_compra: Date
  observacoes?: string
  created_at: Date
}

export interface CompraItem {
  id: number
  compra_id: number
  produto_id: number
  quantidade: number
  preco_unitario: number
  subtotal: number
  created_at: Date
}

export interface ContaPagar {
  id: number
  descricao: string
  fornecedor?: string
  valor: number
  data_vencimento: Date
  data_pagamento?: Date
  status: "pendente" | "pago" | "vencido" | "cancelado"
  categoria?: string
  forma_pagamento?: string
  observacoes?: string
  compra_id?: number
  created_at: Date
  updated_at: Date
}

export interface ContaReceber {
  id: number
  descricao: string
  cliente_id?: number
  valor: number
  data_vencimento: Date
  data_recebimento?: Date
  status: "pendente" | "recebido" | "vencido" | "cancelado"
  categoria?: string
  forma_pagamento?: string
  observacoes?: string
  pedido_id?: number
  created_at: Date
  updated_at: Date
}

export interface MovimentacaoCaixa {
  id: number
  caixa_id: number
  tipo: "entrada" | "saida"
  categoria?: string
  descricao: string
  valor: number
  forma_pagamento?: string
  pedido_id?: number
  conta_pagar_id?: number
  conta_receber_id?: number
  created_at: Date
}
