"use server"

import { createServerClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Pedido, PedidoItem } from "@/lib/db"

export async function createPedido(
  pedido: Omit<Pedido, "id" | "created_at" | "updated_at">,
  itens: Omit<PedidoItem, "id" | "pedido_id" | "created_at">[],
) {
  try {
    const supabase = await createServerClient()

    // Criar o pedido
    const { data: pedidoData, error: pedidoError } = await supabase.from("pedidos").insert([pedido]).select().single()

    if (pedidoError) throw pedidoError

    // Criar os itens do pedido
    const itensComPedidoId = itens.map((item) => ({
      ...item,
      pedido_id: pedidoData.id,
    }))

    const { error: itensError } = await supabase.from("pedido_itens").insert(itensComPedidoId)

    if (itensError) throw itensError

    // Atualizar estoque dos produtos
    for (const item of itens) {
      const { data: produto } = await supabase
        .from("produtos")
        .select("estoque_atual, tipo")
        .eq("id", item.produto_id)
        .single()

      if (produto && produto.tipo === "produto") {
        const novoEstoque = (produto.estoque_atual || 0) - item.quantidade
        await supabase
          .from("produtos")
          .update({ estoque_atual: Math.max(0, novoEstoque) })
          .eq("id", item.produto_id)
      }
    }

    revalidatePath("/pedidos")
    return { success: true, data: pedidoData as Pedido }
  } catch (error) {
    console.error("Erro ao criar pedido:", error)
    return { success: false, error: "Erro ao criar pedido" }
  }
}

export async function getPedidos() {
  try {
    const supabase = await createServerClient()
    const { data, error } = await supabase
      .from("pedidos")
      .select("*, pedido_itens(*)")
      .order("created_at", { ascending: false })

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    console.error("Erro ao buscar pedidos:", error)
    return { success: false, error: "Erro ao buscar pedidos" }
  }
}

export async function getRelatorioVendasMensal(mes: number, ano: number) {
  try {
    const supabase = await createServerClient()
    const dataInicio = new Date(ano, mes - 1, 1)
    const dataFim = new Date(ano, mes, 0, 23, 59, 59)

    const { data, error } = await supabase
      .from("pedidos")
      .select("*, pedido_itens(*, produtos(nome))")
      .gte("created_at", dataInicio.toISOString())
      .lte("created_at", dataFim.toISOString())
      .eq("tipo", "venda")
      .order("created_at", { ascending: false })

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    console.error("Erro ao buscar relatório de vendas:", error)
    return { success: false, error: "Erro ao buscar relatório" }
  }
}
