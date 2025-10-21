"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import type { Cliente } from "@/lib/db"

export async function getClientes() {
  try {
    const data = await prisma.cliente.findMany({
      orderBy: {
        nome: "asc",
      },
    })
    return { success: true, data: data as Cliente[] }
  } catch (error) {
    console.error("Erro ao buscar clientes:", error)
    return { success: false, message: "Erro ao buscar clientes", data: [] }
  }
}

export async function createCliente(cliente: Omit<Cliente, "id" | "created_at" | "updated_at">) {
  try {
    const data = await prisma.cliente.create({ data: cliente })
    revalidatePath("/clientes")
    return { success: true, data: data as Cliente }
  } catch (error) {
    console.error("Erro ao criar cliente:", error)
    return { success: false, message: "Erro ao criar cliente" }
  }
}

export async function updateCliente(id: number, cliente: Partial<Cliente>) {
  try {
    const data = await prisma.cliente.update({
      where: { id },
      data: { ...cliente, updated_at: new Date() },
    })
    revalidatePath("/clientes")
    return { success: true, data: data as Cliente }
  } catch (error) {
    console.error("Erro ao atualizar cliente:", error)
    return { success: false, message: "Erro ao atualizar cliente" }
  }
}

export async function deleteCliente(id: number) {
  try {
    await prisma.cliente.delete({ where: { id } })
    revalidatePath("/clientes")
    return { success: true }
  } catch (error) {
    console.error("Erro ao deletar cliente:", error)
    return { success: false, message: "Erro ao deletar cliente" }
  }
}

