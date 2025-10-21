Text file: layout.tsx
Latest content with line numbers:
1	import type React from "react"
2	import type { Metadata } from "next"
3	import { Geist, Geist_Mono } from "next/font/google"
4	import { Analytics } from "@vercel/analytics/next"
5	import { Toaster } from "@/components/ui/sonner"
6	import { DatabaseInitializer } from "@/components/database-initializer"
7	import "./globals.css"
8	
9	const _geist = Geist({ subsets: ["latin"] })
10	const _geistMono = Geist_Mono({ subsets: ["latin"] })
11	
12	export const metadata: Metadata = {
13	  title: "Sistema de Gestão Empresarial",
14	  description: "Sistema completo de ponto de venda e gestão",
15	  generator: "v0.app",
16	}
17	
18	export default function RootLayout({
19	  children,
20	}: Readonly<{
21	  children: React.ReactNode
22	}>) {
23	  return (
24	    <html lang="pt-BR">
25	      <body className={`font-sans antialiased`}>
26	        <DatabaseInitializer>{children}</DatabaseInitializer>
27	        <Toaster />
28	        <Analytics />
29	      </body>
30	    </html>
31	  )
32	}
33	