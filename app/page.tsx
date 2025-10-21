"use client"

import { Card } from "@/components/ui/card"
import { ShoppingCart, Package, Users, Briefcase, CreditCard, Wallet, TrendingUp, DollarSign } from "lucide-react"
import Link from "next/link"
import { useEffect } from "react"

const modules = [
  {
    id: "novo-pedido",
    title: "Novo Pedido",
    subtitle: "Gerar nova Venda / Orçamento / Pré-pedido",
    icon: ShoppingCart,
    href: "/pedidos/novo",
    hotkey: "F2",
    color: "from-emerald-500 to-emerald-600",
    image: "/point-of-sale-terminal.jpg",
  },
  {
    id: "nova-compra",
    title: "Nova Compra",
    subtitle: "Lançar Pedido de Compra / Reabastecer estoque",
    icon: Package,
    href: "/compras/nova",
    hotkey: "F3",
    color: "from-blue-500 to-blue-600",
    image: "/warehouse-inventory-boxes.jpg",
  },
  {
    id: "clientes",
    title: "Clientes",
    subtitle: "Ver / cadastrar clientes",
    icon: Users,
    href: "/clientes",
    hotkey: "F4",
    color: "from-purple-500 to-purple-600",
    image: "/business-handshake-meeting.jpg",
  },
  {
    id: "produtos",
    title: "Produtos e Serviços",
    subtitle: "Ver / cadastrar produtos e serviços",
    icon: Briefcase,
    href: "/produtos",
    hotkey: "F5",
    color: "from-amber-500 to-amber-600",
    image: "/products-on-shelves.jpg",
  },
  {
    id: "contas-pagar",
    title: "Contas a pagar",
    subtitle: "Ver / cadastrar contas a pagar",
    icon: CreditCard,
    href: "/contas-pagar",
    hotkey: "F6",
    color: "from-red-500 to-red-600",
    image: "/bills-and-invoices.jpg",
  },
  {
    id: "contas-receber",
    title: "Contas a receber",
    subtitle: "Ver / cadastrar contas a receber",
    icon: DollarSign,
    href: "/contas-receber",
    hotkey: "F7",
    color: "from-green-500 to-green-600",
    image: "/calculator-and-money.jpg",
  },
  {
    id: "caixas",
    title: "Caixas",
    subtitle: "Ver / editar caixas de venda",
    icon: Wallet,
    href: "/caixas",
    hotkey: "F8",
    color: "from-indigo-500 to-indigo-600",
    image: "/vintage-cash-register.png",
  },
  {
    id: "fluxo-caixa",
    title: "Fluxo de Caixa",
    subtitle: "Ver todas as entradas e saídas do período",
    icon: TrendingUp,
    href: "/fluxo-caixa",
    hotkey: "F9",
    color: "from-cyan-500 to-cyan-600",
    image: "/financial-charts-graphs.png",
  },
]

export default function HomePage() {
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const module = modules.find((m) => m.hotkey.toLowerCase() === e.key.toLowerCase())
      if (module) {
        window.location.href = module.href
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Sistema de Gestão Empresarial</h1>
          <p className="text-slate-600">Gerencie seu negócio de forma completa e integrada</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {modules.map((module) => {
            const Icon = module.icon
            return (
              <Link key={module.id} href={module.href}>
                <Card className="group relative overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer h-full border-2 hover:border-emerald-500">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={module.image || "/placeholder.svg"}
                      alt={module.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${module.color} opacity-60 group-hover:opacity-70 transition-opacity`}
                    />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5 flex items-center gap-2">
                      <Icon className="w-5 h-5 text-emerald-600" />
                      <span className="text-sm font-semibold text-slate-700">{module.hotkey}</span>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-emerald-600 transition-colors">
                      {module.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{module.subtitle}</p>
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
