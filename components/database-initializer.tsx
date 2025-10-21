"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { verificarEInicializarBanco } from "@/app/actions/setup"
import { Loader2 } from "lucide-react"

export function DatabaseInitializer({ children }: { children: React.ReactNode }) {
  const [isInitializing, setIsInitializing] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function initDatabase() {
      try {
        console.log("[v0] Verificando banco de dados...")
        const result = await verificarEInicializarBanco()

        if (!result.success) {
          console.error("[v0] Erro ao inicializar banco:", JSON.stringify(result.error))
          setError(result.message)
        } else {
          console.log("[v0] Banco de dados pronto:", result.message)
        }
      } catch (err: any) {
        console.error("[v0] Erro na inicialização:", err)
        setError("Erro ao conectar com o banco de dados")
      } finally {
        setIsInitializing(false)
      }
    }

    initDatabase()
  }, [])

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold">Inicializando Sistema</h2>
            <p className="text-muted-foreground">Preparando banco de dados...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4 max-w-md">
          <div className="text-destructive text-5xl">⚠️</div>
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold">Erro na Inicialização</h2>
            <p className="text-muted-foreground">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Tentar Novamente
            </button>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
