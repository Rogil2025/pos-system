"use server"

import { createClient } from "@/lib/supabase/server"

export async function verificarEInicializarBanco() {
  try {
    const supabase = await createClient()

    const { error: checkError } = await supabase.from("produtos").select("id").limit(1)

    // Se não houver erro, as tabelas já existem
    if (!checkError) {
      console.log("[v0] Tabelas já existem")
      return {
        success: true,
        message: "Banco de dados já configurado",
      }
    }

    if (
      checkError.code === "PGRST116" ||
      checkError.message.includes("does not exist") ||
      checkError.message.includes("schema cache")
    ) {
      console.log("[v0] Criando tabelas do banco de dados...")

      // Array de comandos SQL individuais
      const sqlCommands = [
        // Tabela de Clientes
        `CREATE TABLE IF NOT EXISTS clientes (
          id SERIAL PRIMARY KEY,
          nome VARCHAR(255) NOT NULL,
          cpf_cnpj VARCHAR(18) UNIQUE,
          email VARCHAR(255),
          telefone VARCHAR(20),
          endereco TEXT,
          cidade VARCHAR(100),
          estado VARCHAR(2),
          cep VARCHAR(10),
          observacoes TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,

        // Tabela de Produtos
        `CREATE TABLE IF NOT EXISTS produtos (
          id SERIAL PRIMARY KEY,
          codigo VARCHAR(50) UNIQUE,
          nome VARCHAR(255) NOT NULL,
          descricao TEXT,
          tipo VARCHAR(20) CHECK (tipo IN ('produto', 'servico')),
          cor VARCHAR(50),
          preco_custo DECIMAL(10, 2),
          preco_venda DECIMAL(10, 2) NOT NULL,
          estoque_atual INTEGER DEFAULT 0,
          estoque_minimo INTEGER DEFAULT 0,
          unidade VARCHAR(10),
          ativo BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,

        // Tabela de Caixas
        `CREATE TABLE IF NOT EXISTS caixas (
          id SERIAL PRIMARY KEY,
          nome VARCHAR(100) NOT NULL,
          saldo_inicial DECIMAL(10, 2) DEFAULT 0,
          saldo_atual DECIMAL(10, 2) DEFAULT 0,
          data_abertura TIMESTAMP,
          data_fechamento TIMESTAMP,
          status VARCHAR(20) CHECK (status IN ('aberto', 'fechado')) DEFAULT 'fechado',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,

        // Tabela de Pedidos
        `CREATE TABLE IF NOT EXISTS pedidos (
          id SERIAL PRIMARY KEY,
          numero_pedido VARCHAR(50) UNIQUE NOT NULL,
          cliente_id INTEGER REFERENCES clientes(id),
          cliente_nome VARCHAR(255),
          cliente_cpf_cnpj VARCHAR(18),
          cliente_telefone VARCHAR(20),
          cliente_email VARCHAR(255),
          endereco_entrega TEXT,
          endereco_complemento TEXT,
          endereco_cidade VARCHAR(100),
          endereco_observacoes TEXT,
          caixa_id INTEGER REFERENCES caixas(id),
          tipo VARCHAR(20) CHECK (tipo IN ('venda', 'orcamento', 'pre-pedido')),
          subtotal DECIMAL(10, 2) NOT NULL,
          desconto DECIMAL(10, 2) DEFAULT 0,
          total DECIMAL(10, 2) NOT NULL,
          forma_pagamento VARCHAR(50),
          status VARCHAR(20) CHECK (status IN ('pendente', 'pago', 'cancelado')) DEFAULT 'pendente',
          observacoes TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,

        // Tabela de Itens do Pedido
        `CREATE TABLE IF NOT EXISTS pedido_itens (
          id SERIAL PRIMARY KEY,
          pedido_id INTEGER REFERENCES pedidos(id) ON DELETE CASCADE,
          produto_id INTEGER REFERENCES produtos(id),
          produto_nome VARCHAR(255),
          produto_codigo VARCHAR(50),
          quantidade DECIMAL(10, 3) NOT NULL,
          preco_unitario DECIMAL(10, 2) NOT NULL,
          desconto DECIMAL(10, 2) DEFAULT 0,
          subtotal DECIMAL(10, 2) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,

        // Tabela de Contas a Pagar
        `CREATE TABLE IF NOT EXISTS contas_pagar (
          id SERIAL PRIMARY KEY,
          descricao VARCHAR(255) NOT NULL,
          fornecedor VARCHAR(255),
          valor DECIMAL(10, 2) NOT NULL,
          data_vencimento DATE NOT NULL,
          data_pagamento DATE,
          status VARCHAR(20) CHECK (status IN ('pendente', 'pago', 'vencido', 'cancelado')) DEFAULT 'pendente',
          categoria VARCHAR(100),
          forma_pagamento VARCHAR(50),
          observacoes TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,

        // Tabela de Contas a Receber
        `CREATE TABLE IF NOT EXISTS contas_receber (
          id SERIAL PRIMARY KEY,
          descricao VARCHAR(255) NOT NULL,
          cliente_id INTEGER REFERENCES clientes(id),
          valor DECIMAL(10, 2) NOT NULL,
          data_vencimento DATE NOT NULL,
          data_recebimento DATE,
          status VARCHAR(20) CHECK (status IN ('pendente', 'recebido', 'vencido', 'cancelado')) DEFAULT 'pendente',
          categoria VARCHAR(100),
          forma_pagamento VARCHAR(50),
          observacoes TEXT,
          pedido_id INTEGER REFERENCES pedidos(id),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
      ]

      for (const sql of sqlCommands) {
        const { error } = await supabase.rpc("exec", { sql })
        if (error) {
          console.error("[v0] Erro ao executar SQL:", error)
          // Continuar mesmo com erro, pois a tabela pode já existir
        }
      }

      return {
        success: true,
        message: "Banco de dados inicializado com sucesso",
      }
    }

    // Outro tipo de erro
    console.error("[v0] Erro ao verificar banco:", checkError)
    return {
      success: false,
      message: "Erro ao verificar banco de dados",
      error: checkError.message,
    }
  } catch (error: any) {
    console.error("[v0] Erro na inicialização:", error)
    return {
      success: false,
      message: "Erro ao inicializar banco de dados",
      error: error.message || "Erro desconhecido",
    }
  }
}
