"use client"

import { Button } from "@/components/ui/button"
import { Printer, X } from "lucide-react"
import type { Pedido, Cliente } from "@/lib/db"
import { useAppStore } from "@/lib/store"
import QRCode from "react-qr-code"

interface CarrinhoItem {
  produto: {
    id: number
    nome: string
    codigo?: string
    preco_venda: number
  }
  quantidade: number
  desconto: number
  precoUnitario: number
  precoFinal: number
}

interface ReciboVendaProps {
  pedido: Pedido
  cliente: Cliente | null
  itens: CarrinhoItem[]
  enderecoEntrega?: {
    endereco: string
    complemento: string
    cidade: string
    quem_recebe: string
    observacoes?: string
  }
  onClose: () => void
}

export function ReciboVenda({ pedido, cliente, itens, enderecoEntrega, onClose }: ReciboVendaProps) {
  const { produtos, updateProduto } = useAppStore()

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const formatDateTime = (date: Date) => {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date(date))
  }

  const handlePrint = () => {
    setTimeout(() => {
      window.print()
    }, 100)
  }

  const handleClose = () => {
    // Dar baixa no estoque para cada item vendido
    itens.forEach((item) => {
      const produto = produtos.find((p) => p.id === item.produto.id)
      if (produto && produto.tipo === "produto") {
        const novoEstoque = (produto.estoque_atual || 0) - item.quantidade
        updateProduto(produto.id, {
          ...produto,
          estoque_atual: Math.max(0, novoEstoque), // Não permitir estoque negativo
        })
      }
    })

    onClose()
  }

  const formaPagamentoLabel: Record<string, string> = {
    dinheiro: "Dinheiro",
    "cartao-credito": "Cartão de crédito a vista",
    "cartao-debito": "Cartão de débito",
    pix: "PIX",
    boleto: "Boleto",
    "credito-loja": "Crédito da loja",
  }

  return (
    <div className="bg-white">
      <div className="flex justify-end gap-2 mb-4 p-4 print:hidden">
        <Button onClick={handlePrint} className="gap-2">
          <Printer className="h-4 w-4" />
          Imprimir
        </Button>
        <Button variant="outline" onClick={handleClose} className="gap-2 bg-transparent">
          <X className="h-4 w-4" />
          Fechar
        </Button>
      </div>

      <div id="recibo" className="w-[210mm] min-h-[297mm] mx-auto p-8 border print:border-0">
        {/* Header */}
        <div className="flex justify-between items-start mb-6 pb-6 border-b">
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center">
              <div className="text-4xl font-bold text-gray-600">R</div>
            </div>
            <div>
              <h1 className="text-2xl font-bold">Rogil</h1>
              <p className="text-sm">CPF / CNPJ: 055.283.515-37</p>
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-bold">Venda</h2>
            <p className="text-2xl font-bold">{pedido.numero_pedido}</p>
            <div className="mt-2 text-sm">
              <p className="font-semibold">Data / Hora:</p>
              <p>{formatDateTime(pedido.created_at)}</p>
            </div>
            <div className="mt-2 text-sm">
              <p className="font-semibold">Vendedor:</p>
              <p>SISTEMA</p>
            </div>
          </div>
        </div>

        {/* Cliente */}
        <div className="mb-6">
          <table className="w-full border border-gray-300 text-sm">
            <tbody>
              <tr className="border-b border-gray-300">
                <td className="p-2 font-semibold bg-gray-50 w-32">Cliente:</td>
                <td className="p-2">{cliente?.nome || "Anônimo"}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="p-2 font-semibold bg-gray-50">CPF / CNPJ:</td>
                <td className="p-2">{cliente?.cpf_cnpj || "-"}</td>
                <td className="p-2 font-semibold bg-gray-50 w-32">Contatos:</td>
                <td className="p-2">{cliente?.telefone || "-"}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="p-2 font-semibold bg-gray-50">Quem recebe:</td>
                <td className="p-2" colSpan={3}>
                  {enderecoEntrega?.quem_recebe || cliente?.nome || "-"}
                </td>
              </tr>
              <tr className="bg-gray-100">
                <td className="p-2 font-semibold text-center" colSpan={4}>
                  Entrega
                </td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="p-2 font-semibold bg-gray-50">Endereço:</td>
                <td className="p-2" colSpan={3}>
                  {enderecoEntrega?.endereco || cliente?.endereco || "-"}
                </td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="p-2 font-semibold bg-gray-50">Complemento:</td>
                <td className="p-2">{enderecoEntrega?.complemento || "-"}</td>
                <td className="p-2 font-semibold bg-gray-50">Cidade:</td>
                <td className="p-2">{enderecoEntrega?.cidade || cliente?.cidade || "-"}</td>
              </tr>
              {enderecoEntrega?.observacoes && (
                <tr>
                  <td className="p-2 font-semibold bg-gray-50">Obs.:</td>
                  <td className="p-2" colSpan={3}>
                    {enderecoEntrega.observacoes}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Produtos */}
        <div className="mb-6">
          <h3 className="font-bold text-center bg-gray-100 p-2 border border-gray-300">Produtos / Serviços</h3>
          <table className="w-full border border-gray-300">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-2 text-left border-r border-gray-300 w-12">#</th>
                <th className="p-2 text-left border-r border-gray-300">Produto / Serviço</th>
                <th className="p-2 text-right border-r border-gray-300 w-24">R$ Unit.</th>
                <th className="p-2 text-right border-r border-gray-300 w-24">Qtd.</th>
                <th className="p-2 text-right border-r border-gray-300 w-24">R$ Desc.</th>
                <th className="p-2 text-right w-32">Total</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item, index) => (
                <tr key={index} className="border-t border-gray-300">
                  <td className="p-2 border-r border-gray-300">{index + 1}</td>
                  <td className="p-2 border-r border-gray-300">
                    {item.produto.nome}
                    {item.produto.codigo && (
                      <>
                        <br />
                        <span className="text-xs text-gray-600">({item.produto.codigo})</span>
                      </>
                    )}
                  </td>
                  <td className="p-2 text-right border-r border-gray-300">{formatCurrency(item.precoUnitario)}</td>
                  <td className="p-2 text-right border-r border-gray-300">{item.quantidade}</td>
                  <td className="p-2 text-right border-r border-gray-300">{formatCurrency(item.desconto)}</td>
                  <td className="p-2 text-right font-semibold">{formatCurrency(item.precoFinal)}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-gray-400 bg-gray-50">
                <td className="p-2" colSpan={3}></td>
                <td className="p-2 text-right font-semibold">Quantidade total</td>
                <td className="p-2 text-right border-r border-gray-300">
                  {itens.reduce((acc, item) => acc + item.quantidade, 0)}
                </td>
                <td className="p-2 text-right">
                  <span className="font-semibold">Valor total</span>
                  <br />
                  <span className="text-lg font-bold">{formatCurrency(pedido.total)}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Pagamentos */}
        <div className="mb-6">
          <h3 className="font-bold text-center bg-gray-100 p-2 border border-gray-300">Pagamentos</h3>
          <table className="w-full border border-gray-300">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-2 text-left border-r border-gray-300 w-12">#</th>
                <th className="p-2 text-left border-r border-gray-300">Forma de pagamento</th>
                <th className="p-2 text-right border-r border-gray-300 w-32">Parcelas</th>
                <th className="p-2 text-right w-32">Valor</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-gray-300">
                <td className="p-2 border-r border-gray-300">1</td>
                <td className="p-2 border-r border-gray-300">
                  {formaPagamentoLabel[pedido.forma_pagamento || "dinheiro"]}
                </td>
                <td className="p-2 text-right border-r border-gray-300">-</td>
                <td className="p-2 text-right font-semibold">{formatCurrency(pedido.total)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Totais */}
        <div className="mb-6">
          <h3 className="font-bold text-center bg-gray-100 p-2 border border-gray-300">Totais</h3>
          <table className="w-full border border-gray-300">
            <tbody>
              <tr className="border-t border-gray-300">
                <td className="p-2 font-semibold bg-gray-50">Produtos / Serviços</td>
                <td className="p-2 text-right">{formatCurrency(pedido.subtotal)}</td>
                <td className="p-2 font-semibold bg-gray-50">Adicionais</td>
                <td className="p-2 text-right">{formatCurrency(0)}</td>
                <td className="p-2 font-semibold bg-gray-50">Total Bruto</td>
                <td className="p-2 text-right">{formatCurrency(pedido.subtotal)}</td>
              </tr>
              <tr className="border-t border-gray-300">
                <td className="p-2 font-semibold bg-gray-50" colSpan={4}>
                  Descontos
                </td>
                <td className="p-2 font-semibold bg-gray-50">Total Líquido</td>
                <td className="p-2 text-right font-bold text-lg">{formatCurrency(pedido.total)}</td>
              </tr>
              <tr>
                <td className="p-2 text-right" colSpan={4}>
                  {formatCurrency(pedido.desconto)}
                </td>
                <td className="p-2" colSpan={2}></td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center justify-center py-6">
          <QRCode value={`VENDA:${pedido.numero_pedido}`} size={128} />
          <p className="mt-4 font-semibold">Venda de código:</p>
          <p className="text-xl font-bold">{pedido.numero_pedido}</p>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          
          body {
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          
          body * {
            visibility: hidden;
          }
          
          #recibo,
          #recibo * {
            visibility: visible;
          }
          
          #recibo {
            position: absolute;
            left: 0;
            top: 0;
            width: 210mm;
            min-height: 297mm;
            margin: 0;
            padding: 10mm;
            box-sizing: border-box;
          }
          
          /* Garantir que bordas e backgrounds sejam impressos */
          table, th, td {
            border-color: #000 !important;
          }
        }
      `}</style>
    </div>
  )
}
