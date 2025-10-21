"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import type { Produto } from "@/lib/db"

export async function getProdutos() {
  try {
    const data = await prisma.produto.findMany({
      orderBy: {
        nome: "asc",
      },
    })
    return { success: true, data: data as Produto[] }
  } catch (error) {
    console.error("Erro ao buscar produtos:", error)
    return { success: false, error: "Erro ao buscar produtos" }
  }
}

export async function createProduto(produto: Omit<Produto, "id" | "created_at" | "updated_at">) {
  try {
    const data = await prisma.produto.create({ data: produto })
    revalidatePath("/produtos")
    return { success: true, data: data as Produto }
  } catch (error) {
    console.error("Erro ao criar produto:", error)
    return { success: false, error: "Erro ao criar produto" }
  }
}

export async function updateProduto(id: number, produto: Partial<Produto>) {
  try {
    const data = await prisma.produto.update({
      where: { id },
      data: { ...produto, updated_at: new Date() },
    })
    revalidatePath("/produtos")
    return { success: true, data: data as Produto }
  } catch (error) {
    console.error("Erro ao atualizar produto:", error)
    return { success: false, error: "Erro ao atualizar produto" }
  }
}

export async function deleteProduto(id: number) {
  try {
    await prisma.produto.delete({ where: { id } })
    revalidatePath("/produtos")
    return { success: true }
  } catch (error) {
    console.error("Erro ao deletar produto:", error)
    return { success: false, error: "Erro ao deletar produto" }
  }
}

