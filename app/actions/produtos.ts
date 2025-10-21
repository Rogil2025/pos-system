"use server"

import { createServerClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Produto } from "@/lib/db"

export async function getProdutos() {
  try {
    const supabase = await createServerClient()
    const { data, error } = await supabase.from("produtos").select("*").order("nome", { ascending: true })

    if (error) throw error
    return { success: true, data: data as Produto[] }
  } catch (error) {
    console.error("Erro ao buscar produtos:", error)
    return { success: false, error: "Erro ao buscar produtos" }
  }
}

export async function createProduto(produto: Omit<Produto, "id" | "created_at" | "updated_at">) {
  try {
    const supabase = await createServerClient()
    const { data, error } = await supabase.from("produtos").insert([produto]).select().single()

    if (error) throw error
    revalidatePath("/produtos")
    return { success: true, data: data as Produto }
  } catch (error) {
    console.error("Erro ao criar produto:", error)
    return { success: false, error: "Erro ao criar produto" }
  }
}

export async function updateProduto(id: number, produto: Partial<Produto>) {
  try {
    const supabase = await createServerClient()
    const { data, error } = await supabase
      .from("produtos")
      .update({ ...produto, updated_at: new Date() })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error
    revalidatePath("/produtos")
    return { success: true, data: data as Produto }
  } catch (error) {
    console.error("Erro ao atualizar produto:", error)
    return { success: false, error: "Erro ao atualizar produto" }
  }
}

export async function deleteProduto(id: number) {
  try {
    const supabase = await createServerClient()
    const { error } = await supabase.from("produtos").delete().eq("id", id)

    if (error) throw error
    revalidatePath("/produtos")
    return { success: true }
  } catch (error) {
    console.error("Erro ao deletar produto:", error)
    return { success: false, error: "Erro ao deletar produto" }
  }
}
