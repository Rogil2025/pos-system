
"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import type { Pedido, PedidoItem } from "@/lib/db"

export async function createPedido(
  pedido: Omit<Pedido, "id" | "created_at" | "updated_at">,
  itens: Omit<PedidoItem, "id" | "pedido_id" | "created_at">[],
) {
  try {
    const createdPedido = await prisma.pedido.create({
      data: {
        ...pedido,
        pedidoItems: {
          create: itens.map(item => ({
            produto_id: item.produto_id,
            quantidade: item.quantidade,
            preco_unitario: item.preco_unitario,
            desconto: item.desconto,
            subtotal: item.subtotal,
          })),
        },
      },
      include: {
        pedidoItems: true,
      },
    })

    // Atualizar estoque dos produtos
    for (const item of itens) {
      const produto = await prisma.produto.findUnique({
        where: { id: item.produto_id },
        select: { estoque_atual: true, tipo: true },
      })

      if (produto && produto.tipo === "produto") {
        const novoEstoque = (produto.estoque_atual || 0) - item.quantidade
        await prisma.produto.update({
          where: { id: item.produto_id },
          data: { estoque_atual: Math.max(0, novoEstoque) },
        })
      }
    }

    revalidatePath("/pedidos")
    return { success: true, data: createdPedido as Pedido }
  } catch (error) {
    console.error("Erro ao criar pedido:", error)
    return { success: false, error: "Erro ao criar pedido" }
  }
}

export async function getPedidos() {
  try {
    const data = await prisma.pedido.findMany({
      include: {
        pedidoItems: true,
      },
      orderBy: {
        created_at: "desc",
      },
    })
    return { success: true, data }
  } catch (error) {
    console.error("Erro ao buscar pedidos:", error)
    return { success: false, error: "Erro ao buscar pedidos" }
  }
}

export async function getRelatorioVendasMensal(mes: number, ano: number) {
  try {
    const dataInicio = new Date(ano, mes - 1, 1)
    const dataFim = new Date(ano, mes, 0, 23, 59, 59)

    const data = await prisma.pedido.findMany({
      where: {
        created_at: {
          gte: dataInicio,
          lte: dataFim,
        },
        tipo: "venda",
      },
      include: {
        pedidoItems: {
          include: {
            produto: { select: { nome: true } },
          },
        },
      },
      orderBy: {
        created_at: "desc",
      },
    })

    return { success: true, data }
  } catch (error) {
    console.error("Erro ao buscar relatório de vendas:", error)
    return { success: false, error: "Erro ao buscar relatório" }
  }
}

