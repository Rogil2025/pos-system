Text file: database-initializer.tsx
Latest content with line numbers:
1	"use client"
2	
3	import type React from "react"
4	
5	import { useEffect, useState } from "react"
6	import { verificarEInicializarBanco } from "@/app/actions/setup"
7	import { Loader2 } from "lucide-react"
8	
9	export function DatabaseInitializer({ children }: { children: React.ReactNode }) {
10	  const [isInitializing, setIsInitializing] = useState(true)
11	  const [error, setError] = useState<string | null>(null)
12	
13	  useEffect(() => {
14	    async function initDatabase() {
15	      try {
16	        console.log("[v0] Verificando banco de dados...")
17	        const result = await verificarEInicializarBanco()
18	
19	        if (!result.success) {
20	          console.error("[v0] Erro ao inicializar banco:", result.error)
21	          setError(result.message)
22	        } else {
23	          console.log("[v0] Banco de dados pronto:", result.message)
24	        }
25	      } catch (err: any) {
26	        console.error("[v0] Erro na inicialização:", err)
27	        setError("Erro ao conectar com o banco de dados")
28	      } finally {
29	        setIsInitializing(false)
30	      }
31	    }
32	
33	    initDatabase()
34	  }, [])
35	
36	  if (isInitializing) {
37	    return (
38	      <div className="flex min-h-screen items-center justify-center bg-background">
39	        <div className="text-center space-y-4">
40	          <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
41	          <div className="space-y-2">
42	            <h2 className="text-2xl font-semibold">Inicializando Sistema</h2>
43	            <p className="text-muted-foreground">Preparando banco de dados...</p>
44	          </div>
45	        </div>
46	      </div>
47	    )
48	  }
49	
50	  if (error) {
51	    return (
52	      <div className="flex min-h-screen items-center justify-center bg-background">
53	        <div className="text-center space-y-4 max-w-md">
54	          <div className="text-destructive text-5xl">⚠️</div>
55	          <div className="space-y-2">
56	            <h2 className="text-2xl font-semibold">Erro na Inicialização</h2>
57	            <p className="text-muted-foreground">{error}</p>
58	            <button
59	              onClick={() => window.location.reload()}
60	              className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
61	            >
62	              Tentar Novamente
63	            </button>
64	          </div>
65	        </div>
66	      </div>
67	    )
68	  }
69	
70	  return <>{children}</>
71	}
72	