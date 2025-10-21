"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Produto } from "@/lib/db"
import { toast } from "sonner"
import { createProduto, updateProduto } from "@/app/actions/produtos"

const produtoSchema = z.object({
  codigo: z.string().optional(),
  nome: z.string().min(1, "Nome é obrigatório"),
  descricao: z.string().optional(),
  tipo: z.enum(["produto", "servico"]),
  cor: z.string().optional(),
  preco_custo: z.string().optional(),
  preco_venda: z.string().min(1, "Preço de venda é obrigatório"),
  estoque_atual: z.string().optional(),
  estoque_minimo: z.string().optional(),
  unidade: z.string().optional(),
})

type ProdutoFormData = z.infer<typeof produtoSchema>

interface ProdutoDialogProps {
  open: boolean
  onOpenChange: (open: boolean | ((shouldReload?: boolean) => void)) => void
  produto?: Produto | null
}

export function ProdutoDialog({ open, onOpenChange, produto }: ProdutoDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProdutoFormData>({
    resolver: zodResolver(produtoSchema),
    defaultValues: {
      tipo: "produto",
    },
  })

  const tipo = watch("tipo")

  useEffect(() => {
    if (produto) {
      reset({
        codigo: produto.codigo || "",
        nome: produto.nome,
        descricao: produto.descricao || "",
        tipo: produto.tipo,
        cor: produto.cor || "",
        preco_custo: produto.preco_custo?.toString() || "",
        preco_venda: produto.preco_venda.toString(),
        estoque_atual: produto.estoque_atual.toString(),
        estoque_minimo: produto.estoque_minimo.toString(),
        unidade: produto.unidade || "un",
      })
    } else {
      reset({
        codigo: "",
        nome: "",
        descricao: "",
        tipo: "produto",
        cor: "",
        preco_custo: "",
        preco_venda: "",
        estoque_atual: "0",
        estoque_minimo: "0",
        unidade: "un",
      })
    }
  }, [produto, reset, open])

  const onSubmit = async (data: ProdutoFormData) => {
    setIsSubmitting(true)
    try {
      const produtoData = {
        codigo: data.codigo || undefined,
        nome: data.nome,
        descricao: data.descricao || undefined,
        tipo: data.tipo,
        cor: data.cor || undefined,
        preco_custo: data.preco_custo ? Number.parseFloat(data.preco_custo) : undefined,
        preco_venda: Number.parseFloat(data.preco_venda),
        estoque_atual: data.estoque_atual ? Number.parseInt(data.estoque_atual) : 0,
        estoque_minimo: data.estoque_minimo ? Number.parseInt(data.estoque_minimo) : 0,
        unidade: data.unidade || "un",
        ativo: true,
      }

      if (produto) {
        const result = await updateProduto(produto.id, produtoData)
        if (result.success) {
          toast.success("Produto atualizado com sucesso")
          if (typeof onOpenChange === "function") {
            onOpenChange(true)
          }
        } else {
          toast.error(result.error || "Erro ao atualizar produto")
        }
      } else {
        const result = await createProduto(produtoData)
        if (result.success) {
          toast.success("Produto cadastrado com sucesso")
          if (typeof onOpenChange === "function") {
            onOpenChange(true)
          }
        } else {
          toast.error(result.error || "Erro ao cadastrar produto")
        }
      }
    } catch (error) {
      console.error("Erro ao salvar produto:", error)
      toast.error("Erro ao salvar produto")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(open) => (typeof onOpenChange === "function" ? onOpenChange(open) : null)}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{produto ? "Editar Item" : "Novo Item"}</DialogTitle>
          <DialogDescription>
            {produto ? "Atualize as informações do item" : "Preencha os dados do novo item"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="tipo">Tipo *</Label>
              <Select value={tipo} onValueChange={(value) => setValue("tipo", value as "produto" | "servico")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="produto">Produto</SelectItem>
                  <SelectItem value="servico">Serviço</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="codigo">Código</Label>
              <Input id="codigo" {...register("codigo")} placeholder="SKU ou código interno" />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="nome">Nome *</Label>
              <Input id="nome" {...register("nome")} />
              {errors.nome && <p className="text-sm text-red-600 mt-1">{errors.nome.message}</p>}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="cor">Cor</Label>
              <Input id="cor" {...register("cor")} placeholder="Ex: Azul, Vermelho, Preto..." />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea id="descricao" {...register("descricao")} rows={2} />
            </div>

            <div>
              <Label htmlFor="preco_custo">Preço de Custo</Label>
              <Input id="preco_custo" type="number" step="0.01" {...register("preco_custo")} placeholder="0.00" />
            </div>

            <div>
              <Label htmlFor="preco_venda">Preço de Venda *</Label>
              <Input id="preco_venda" type="number" step="0.01" {...register("preco_venda")} placeholder="0.00" />
              {errors.preco_venda && <p className="text-sm text-red-600 mt-1">{errors.preco_venda.message}</p>}
            </div>

            {tipo === "produto" && (
              <>
                <div>
                  <Label htmlFor="estoque_atual">Estoque Atual</Label>
                  <Input id="estoque_atual" type="number" {...register("estoque_atual")} placeholder="0" />
                </div>

                <div>
                  <Label htmlFor="estoque_minimo">Estoque Mínimo</Label>
                  <Input id="estoque_minimo" type="number" {...register("estoque_minimo")} placeholder="0" />
                </div>

                <div>
                  <Label htmlFor="unidade">Unidade</Label>
                  <Input id="unidade" {...register("unidade")} placeholder="un, kg, l, etc" />
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => (typeof onOpenChange === "function" ? onOpenChange(false) : null)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isSubmitting}>
              {isSubmitting ? "Salvando..." : produto ? "Atualizar" : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
