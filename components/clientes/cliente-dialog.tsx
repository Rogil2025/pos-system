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
import type { Cliente } from "@/lib/db"
import { toast } from "sonner"
import { createCliente, updateCliente } from "@/app/actions/clientes"

const clienteSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  cpf_cnpj: z.string().optional(),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  telefone: z.string().optional(),
  endereco: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().max(2, "Use a sigla do estado").optional(),
  cep: z.string().optional(),
  observacoes: z.string().optional(),
})

type ClienteFormData = z.infer<typeof clienteSchema>

interface ClienteDialogProps {
  open: boolean
  onOpenChange: (open: boolean | ((shouldReload?: boolean) => void)) => void
  cliente?: Cliente | null
}

export function ClienteDialog({ open, onOpenChange, cliente }: ClienteDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClienteFormData>({
    resolver: zodResolver(clienteSchema),
  })

  useEffect(() => {
    if (cliente) {
      reset({
        nome: cliente.nome,
        cpf_cnpj: cliente.cpf_cnpj || "",
        email: cliente.email || "",
        telefone: cliente.telefone || "",
        endereco: cliente.endereco || "",
        cidade: cliente.cidade || "",
        estado: cliente.estado || "",
        cep: cliente.cep || "",
        observacoes: cliente.observacoes || "",
      })
    } else {
      reset({
        nome: "",
        cpf_cnpj: "",
        email: "",
        telefone: "",
        endereco: "",
        cidade: "",
        estado: "",
        cep: "",
        observacoes: "",
      })
    }
  }, [cliente, reset, open])

  const onSubmit = async (data: ClienteFormData) => {
    setIsSubmitting(true)
    try {
      if (cliente) {
        const result = await updateCliente(cliente.id, data)
        if (result.success) {
          toast.success("Cliente atualizado com sucesso")
          if (typeof onOpenChange === "function") {
            onOpenChange(true)
          }
        } else {
          toast.error(result.message || "Erro ao atualizar cliente")
        }
      } else {
        const result = await createCliente(data)
        if (result.success) {
          toast.success("Cliente cadastrado com sucesso")
          if (typeof onOpenChange === "function") {
            onOpenChange(true)
          }
        } else {
          toast.error(result.message || "Erro ao cadastrar cliente")
        }
      }
    } catch (error) {
      console.error("Erro ao salvar cliente:", error)
      toast.error("Erro ao salvar cliente")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(open) => (typeof onOpenChange === "function" ? onOpenChange(open) : null)}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{cliente ? "Editar Cliente" : "Novo Cliente"}</DialogTitle>
          <DialogDescription>
            {cliente ? "Atualize as informações do cliente" : "Preencha os dados do novo cliente"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="nome">Nome *</Label>
              <Input id="nome" {...register("nome")} />
              {errors.nome && <p className="text-sm text-red-600 mt-1">{errors.nome.message}</p>}
            </div>

            <div>
              <Label htmlFor="cpf_cnpj">CPF/CNPJ</Label>
              <Input id="cpf_cnpj" {...register("cpf_cnpj")} />
            </div>

            <div>
              <Label htmlFor="telefone">Telefone</Label>
              <Input id="telefone" {...register("telefone")} />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="endereco">Endereço</Label>
              <Input id="endereco" {...register("endereco")} />
            </div>

            <div>
              <Label htmlFor="cidade">Cidade</Label>
              <Input id="cidade" {...register("cidade")} />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="estado">Estado</Label>
                <Input id="estado" {...register("estado")} maxLength={2} placeholder="SP" />
                {errors.estado && <p className="text-sm text-red-600 mt-1">{errors.estado.message}</p>}
              </div>
              <div>
                <Label htmlFor="cep">CEP</Label>
                <Input id="cep" {...register("cep")} />
              </div>
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" {...register("observacoes")} rows={3} />
            </div>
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
              {isSubmitting ? "Salvando..." : cliente ? "Atualizar" : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
