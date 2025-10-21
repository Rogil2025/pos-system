"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Cliente } from "@/lib/db"

export async function getClientes() {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from("clientes").select("*").order("nome", { ascending: true })

    if (error) throw error
    return { success: true, data: data as Cliente[] }
  } catch (error) {
    console.error("Erro ao buscar clientes:", error)
    return { success: false, message: "Erro ao buscar clientes", data: [] }
  }
}

export async function createCliente(cliente: Omit<Cliente, "id" | "created_at" | "updated_at">) {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from("clientes").insert([cliente]).select().single()

    if (error) throw error
    revalidatePath("/clientes")
    return { success: true, data: data as Cliente }
  } catch (error) {
    console.error("Erro ao criar cliente:", error)
    return { success: false, message: "Erro ao criar cliente" }
  }
}

export async function updateCliente(id: number, cliente: Partial<Cliente>) {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("clientes")
      .update({ ...cliente, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error
    revalidatePath("/clientes")
    return { success: true, data: data as Cliente }
  } catch (error) {
    console.error("Erro ao atualizar cliente:", error)
    return { success: false, message: "Erro ao atualizar cliente" }
  }
}

export async function deleteCliente(id: number) {
  try {
    const supabase = await createClient()
    const { error } = await supabase.from("clientes").delete().eq("id", id)

    if (error) throw error
    revalidatePath("/clientes")
    return { success: true }
  } catch (error) {
    console.error("Erro ao deletar cliente:", error)
    return { success: false, message: "Erro ao deletar cliente" }
  }
}
