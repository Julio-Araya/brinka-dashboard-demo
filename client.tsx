"use client"

import { useMemo, useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Sparkles, ExternalLink, CheckCircle } from "lucide-react"

function ApplicationToggle({ id, initial }: { id: string; initial: boolean }) {
  const [on, setOn] = useState<boolean>(!!initial)

  const toggle = () => {
    setOn(!on)
    // In demo mode, just toggle locally
  }

  return (
    <Button
      variant={on ? "default" : "outline"}
      size="sm"
      onClick={toggle}
      className={`rounded-full ${on ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "text-gray-700 hover:bg-slate-50"}`}
      aria-pressed={on}
      title={on ? "Marcado como enviado" : "Marcar como enviado"}
    >
      {on ? "Enviada" : "Marcar"}
    </Button>
  )
}

export default function RevisarClient({ searchId, runId }: { searchId?: string; runId?: string }) {
  const [toReview, setToReview] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTitle, setSearchTitle] = useState("")

  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch('/demo-data.json')
        const data = await response.json()

        // Find the search
        const search = data.searches.find((s: any) => s.id === searchId)
        if (search) {
          setSearchTitle(search.title || "")
        }

        // Find results for this search's run (without email)
        const run = data.runs.find((r: any) => r.search_id === searchId)
        if (run) {
          const runResults = data.results.filter((r: any) => r.run_id === run.id && r.is_match && !r.recruiter_email)
          setToReview(runResults)
        }
      } catch (error) {
        console.error('Error loading demo data:', error)
      } finally {
        setLoading(false)
      }
    }
    if (searchId) {
      loadData()
    }
  }, [searchId])

  const fmtDate = (s?: string | null) => {
    if (!s) return "—"
    const d = new Date(s)
    return isNaN(d.getTime()) ? s : d.toLocaleDateString("es-ES")
  }

  const oldestDays = useMemo(() => {
    if (!toReview.length) return 0
    const toMs = (s?: string | null) => (s ? new Date(s).getTime() : Number.NaN)
    const times = toReview
      .map((r: any) => toMs(r.first_seen_at || r.posted_at || r.published_at))
      .filter((t) => !Number.isNaN(t))
    if (!times.length) return 0
    const oldest = Math.min(...times)
    return Math.max(0, Math.round((Date.now() - oldest) / (1000 * 60 * 60 * 24)))
  }, [toReview])

  const chip = (
    <div className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200">
      <CheckCircle className="h-4 w-4 text-emerald-600 mr-1" />
      <span className="text-base font-medium text-emerald-700">Completado</span>
    </div>
  )

  if (loading) return <div className="p-8">Cargando…</div>

  if (searchId && toReview.length === 0) {
    return (
      <div className="p-8 text-center space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">No se encontraron resultados</h2>
        <p className="text-gray-600">
          Para la búsqueda "{searchTitle || "especificada"}", no hay resultados disponibles en este momento.
        </p>
        <Button asChild className="bg-[#0066FF] hover:bg-[#0052CC] text-white rounded-xl">
          <a href="/dashboard">Regresar al Inicio</a>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-8 p-4 md:p-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
           <h1 className="text-3xl font-bold bg-gradient-to-r from-[#0066FF] via-[#8B5CF6] to-[#C2185B] bg-clip-text text-transparent">
             Resultados Encontrados
           </h1>
           {chip}
         </div>
         <p className="text-lg text-gray-600">
           Encontramos puestos que hacen match con tu perfil, pero no pudimos identificar un correo del reclutador. Te
           recomendamos postular manualmente.
         </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="rounded-2xl border border-slate-200/60 shadow-lg bg-gradient-to-br from-white via-white to-pink-50/50 backdrop-blur hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-[#C2185B] mb-2">{toReview.length}</div>
            <div className="text-sm text-slate-600 font-medium">Resultados Encontrados</div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border border-slate-200/60 shadow-lg bg-gradient-to-br from-white via-white to-blue-50/50 backdrop-blur hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-[#0066FF] mb-2">{oldestDays}</div>
            <div className="text-sm text-slate-600 font-medium">días tiene la publicación más antigua</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border border-slate-200/60 shadow-lg bg-white/90 backdrop-blur">
        <CardHeader>
           <CardTitle className="text-xl font-bold text-slate-900 flex items-center space-x-2">
             <span className="text-2xl">🎯</span>
             <span>
               Resultados Encontrados para{" "}
               <span className="text-2xl font-extrabold bg-gradient-to-r from-[#0066FF] to-[#C2185B] bg-clip-text text-transparent">
                 {searchTitle || "—"}
               </span>
             </span>
           </CardTitle>
         </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-slate-200/60 overflow-hidden shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-slate-50 to-orange-50/30 border-b border-slate-200/60">
                  <TableHead className="font-semibold text-slate-700">Puesto</TableHead>
                  <TableHead className="font-semibold text-slate-700">Empresa</TableHead>
                  <TableHead className="font-semibold text-slate-700">Fecha de Publicación</TableHead>
                  <TableHead className="font-semibold text-slate-700">Enlace a la Oferta</TableHead>
                  <TableHead className="font-semibold text-slate-700">¿Postulación enviada?</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {toReview.map((r: any) => {
                  const puesto = r["Nombre_Del_Puesto"] || r.title || "—"
                  const fecha = r.first_seen_at || r.posted_at || r.published_at || null
                  const url = (r as any).job_url || "#"
                  return (
                    <TableRow
                      key={r.id}
                      className="hover:bg-gradient-to-r hover:from-slate-50/50 hover:to-orange-50/20 transition-all duration-200 border-b border-slate-100/60"
                    >
                      <TableCell className="font-medium text-slate-900">{puesto}</TableCell>
                      <TableCell className="text-slate-700">{r.company ?? "—"}</TableCell>
                      <TableCell className="text-slate-700">{fmtDate(fecha)}</TableCell>
                      <TableCell>
                        <Button
                          asChild
                          className="bg-[#0066FF] hover:bg-[#0052CC] text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                          size="sm"
                          disabled={!url || url === "#"}
                        >
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4 mr-1" />
                            Ir a la Oferta
                          </a>
                        </Button>
                      </TableCell>

                      {/* Toggle */}
                      <TableCell>
                        <ApplicationToggle id={r.id} initial={!!r.application_sent} />
                      </TableCell>
                    </TableRow>
                  )
                })}
                {toReview.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                      Nada por revisar 👌
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="mt-8 p-6 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-2xl border border-orange-200">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Consejo de la IA</h3>
            </div>
            <p className="text-gray-700 mb-4">
              Estas oportunidades tienen un alto match con tu perfil. Postula cuanto antes; concentran la mayor cantidad
              de aplicaciones en los primeros días.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-white rounded-full text-sm text-gray-600 border">
                💡 Personaliza tu carta
              </span>
              <span className="px-3 py-1 bg-white rounded-full text-sm text-gray-600 border">
                🎯 Menciona logros medibles
              </span>
              <span className="px-3 py-1 bg-white rounded-full text-sm text-gray-600 border">
                ⚡ Postula en 48 horas
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}