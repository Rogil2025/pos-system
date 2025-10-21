"use client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Plus, DollarSign } from "lucide-react"
import Link from "next/link"
import { useAppStore } from "@/lib/store"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

export default function CaixasPage() {
  const { caixas, caixaAtivo } = useAppStore()

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center gap-4">
          <Link href="/">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Caixas</h1>
            <p className="text-slate-600">Gerencie os caixas de venda</p>
          </div>
        </div>

        {caixaAtivo && (
          <Card className="mb-6 border-emerald-500 bg-emerald-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emerald-800">
                <DollarSign className="h-5 w-5" />
                Caixa Ativo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-emerald-700">Nome</p>
                  <p className="text-lg font-bold text-emerald-900">{caixaAtivo.nome}</p>
                </div>
                <div>
                  <p className="text-sm text-emerald-700">Saldo Inicial</p>
                  <p className="text-lg font-bold text-emerald-900">{formatCurrency(caixaAtivo.saldo_inicial)}</p>
                </div>
                <div>
                  <p className="text-sm text-emerald-700">Saldo Atual</p>
                  <p className="text-lg font-bold text-emerald-900">{formatCurrency(caixaAtivo.saldo_atual)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Histórico de Caixas</CardTitle>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="h-4 w-4 mr-2" />
                Abrir Novo Caixa
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {caixas.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <DollarSign className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Nenhum caixa registrado</p>
                <p className="text-sm">Abra um novo caixa para começar</p>
              </div>
            ) : (
              <div className="space-y-3">
                {caixas.map((caixa) => (
                  <Card key={caixa.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold">{caixa.nome}</h4>
                            <Badge variant={caixa.status === "aberto" ? "default" : "secondary"}>
                              {caixa.status === "aberto" ? "Aberto" : "Fechado"}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600">
                            {caixa.data_abertura &&
                              `Abertura: ${format(new Date(caixa.data_abertura), "dd/MM/yyyy HH:mm", { locale: ptBR })}`}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-slate-600">Saldo</p>
                          <p className="text-lg font-bold text-emerald-600">{formatCurrency(caixa.saldo_atual)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
