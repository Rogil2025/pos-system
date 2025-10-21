"use server"

import prisma from "@/lib/db"

export async function verificarEInicializarBanco() {
  try {
    // Verificar se o banco de dados tem dados iniciais
    const clienteCount = await prisma.cliente.count();
    const produtoCount = await prisma.produto.count();
    const caixaCount = await prisma.caixa.count();

    if (clienteCount === 0 && produtoCount === 0 && caixaCount === 0) {
      console.log("[v0] Banco de dados vazio. Por favor, execute `npx prisma db seed` para popular.");
      return {
        success: false,
        message: "Banco de dados vazio. Por favor, execute `npx prisma db seed` para popular.",
      };
    }

    console.log("[v0] Banco de dados configurado e acessível.");
    return {
      success: true,
      message: "Banco de dados configurado e acessível.",
    };
  } catch (error: any) {
    console.error("[v0] Erro na inicialização do banco de dados:", error);
    return {
      success: false,
      message: "Erro ao inicializar banco de dados",
      error: error.message || "Erro desconhecido",
    };
  }
}

