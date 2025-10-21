"use client"

import { useEffect } from "react"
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
import { useAppStore } from "@/lib/store"
import type { ContaPagar } from "@/lib/db"
import { format } from "date-fns"

const contaPagarSchema = z.object({
  descricao: z.string().min(1, "Descrição é obrigatória"),
  fornecedor: z.string().optional(),
  valor: z.string().min(1, "Valor é obrigatório"),
  data_vencimento: z.string().min(1, "Data de vencimento é obrigatória"),
  categoria: z.string().optional(),
  forma_pagamento: z.string().optional(),
  observacoes: z.string().optional(),
})

type ContaPagarFormData = z.infer<typeof contaPagarSchema>

interface ContaPagarDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  conta?: ContaPagar | null
}

export function ContaPagarDialog({ open, onOpenChange, conta }: ContaPagarDialogProps) {
  const { addContaPagar, updateContaPagar } = useAppStore()

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ContaPagarFormData>({
    resolver: zodResolver(contaPagarSchema),
  })

  const formaPagamento = watch("forma_pagamento")

  useEffect(() => {
    if (conta) {
      reset({
        descricao: conta.descricao,
        fornecedor: conta.fornecedor || "",
        valor: conta.valor.toString(),
        data_vencimento: format(new Date(conta.data_vencimento), "yyyy-MM-dd"),
        categoria: conta.categoria || "",
        forma_pagamento: conta.forma_pagamento || "",
        observacoes: conta.observacoes || "",
      })
    } else {
      reset({
        descricao: "",
        fornecedor: "",
        valor: "",
        data_vencimento: "",
        categoria: "",
        forma_pagamento: "",
        observacoes: "",
      })
    }
  }, [conta, reset, open])

  const onSubmit = (data: ContaPagarFormData) => {
    const contaData = {
      descricao: data.descricao,
      fornecedor: data.fornecedor || undefined,
      valor: Number.parseFloat(data.valor),
      data_vencimento: new Date(data.data_vencimento),
      categoria: data.categoria || undefined,
      forma_pagamento: data.forma_pagamento || undefined,
      observacoes: data.observacoes || undefined,
      status: "pendente" as const,
    }

    if (conta) {
      updateContaPagar(conta.id, {
        ...contaData,
        updated_at: new Date(),
      })
    } else {
      const novaConta: ContaPagar = {
        id: Date.now(),
        ...contaData,
        created_at: new Date(),
        updated_at: new Date(),
      }
      addContaPagar(novaConta)
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{conta ? "Editar Conta a Pagar" : "Nova Conta a Pagar"}</DialogTitle>
          <DialogDescription>
            {conta ? "Atualize as informações da conta" : "Preencha os dados da nova conta"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="descricao">Descrição *</Label>
              <Input id="descricao" {...register("descricao")} placeholder="Ex: Aluguel, Energia, Fornecedor X" />
              {errors.descricao && <p className="text-sm text-red-600 mt-1">{errors.descricao.message}</p>}
            </div>

            <div>
              <Label htmlFor="fornecedor">Fornecedor</Label>
              <Input id="fornecedor" {...register("fornecedor")} placeholder="Nome do fornecedor" />
            </div>

            <div>
              <Label htmlFor="categoria">Categoria</Label>
              <Input id="categoria" {...register("categoria")} placeholder="Ex: Despesas fixas, Compras" />
            </div>

            <div>
              <Label htmlFor="valor">Valor *</Label>
              <Input id="valor" type="number" step="0.01" {...register("valor")} placeholder="0.00" />
              {errors.valor && <p className="text-sm text-red-600 mt-1">{errors.valor.message}</p>}
            </div>

            <div>
              <Label htmlFor="data_vencimento">Data de Vencimento *</Label>
              <Input id="data_vencimento" type="date" {...register("data_vencimento")} />
              {errors.data_vencimento && <p className="text-sm text-red-600 mt-1">{errors.data_vencimento.message}</p>}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="forma_pagamento">Forma de Pagamento</Label>
              <Select value={formaPagamento} onValueChange={(value) => setValue("forma_pagamento", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dinheiro">Dinheiro</SelectItem>
                  <SelectItem value="cartao_credito">Cartão de Crédito</SelectItem>
                  <SelectItem value="cartao_debito">Cartão de Débito</SelectItem>
                  <SelectItem value="pix">PIX</SelectItem>
                  <SelectItem value="boleto">Boleto</SelectItem>
                  <SelectItem value="transferencia">Transferência</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" {...register("observacoes")} rows={3} />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
              {conta ? "Atualizar" : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
