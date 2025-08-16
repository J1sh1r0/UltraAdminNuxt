<script setup lang="ts">
// ===== Tipos =====
type EvidenceRating = { score: number; reason: string }
type Accion = {
  _id: string
  tecnico: string
  tipo: string
  fecha: string | Date
  imagenes?: string[]
  comentario?: string
  descripcion?: string
  estado?: 'Completada' | 'Pendiente' | 'En proceso' | string
}

// ===== Datos (desde API Nuxt) =====
const { data, pending, error, refresh } = await useFetch<Accion[]>('/api/actions')
const acciones = computed(() => data.value ?? [])

// ===== Filtros =====
const busqueda = ref('')
const tipoSeleccionado = ref<string | null>(null)
const rangoFechas = ref<[Date | null, Date | null] | null>(null)
const opcionesTipo = computed(() =>
  Array.from(new Set(acciones.value.map(a => a.tipo).filter(Boolean)))
)

const normalizar = (v: any) => String(v ?? '').toLowerCase().trim()
const dentroDeRango = (fechaStr: string | Date) => {
  if (!rangoFechas.value || (!rangoFechas.value[0] && !rangoFechas.value[1])) return true
  const f = new Date(fechaStr).setHours(0, 0, 0, 0)
  const [ini, fin] = rangoFechas.value
  const iniT = ini ? new Date(ini).setHours(0, 0, 0, 0) : null
  const finT = fin ? new Date(fin).setHours(23, 59, 59, 999) : null
  if (iniT && f < iniT) return false
  if (finT && f > finT) return false
  return true
}

const accionesFiltradas = computed(() => {
  const q = normalizar(busqueda.value)
  return acciones.value.filter(a => {
    const coincideTexto =
      !q ||
      normalizar(a.tecnico).includes(q) ||
      normalizar(a.tipo).includes(q) ||
      normalizar(a.comentario).includes(q) ||
      normalizar(a.descripcion).includes(q)
    const coincideTipo = !tipoSeleccionado.value || a.tipo === tipoSeleccionado.value
    const coincideFecha = dentroDeRango(a.fecha)
    return coincideTexto && coincideTipo && coincideFecha
  })
})

const totalEvidencias = computed(() =>
  accionesFiltradas.value.reduce((acc, a) => acc + (a.imagenes?.length || 0), 0)
)

const formatDate = (v: string | Date) =>
  new Date(v).toLocaleString('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const colorEstado = (estado?: string) => {
  const e = (estado || '').toLowerCase()
  if (e.includes('complet')) return 'success'
  if (e.includes('pend')) return 'warning'
  if (e.includes('proce')) return 'info'
  return 'secondary'
}

// ===== Modal de evidencias + visor + ratings =====
const mostrarModal = ref(false)
const imagenesActuales = ref<string[]>([])
const detallesAccion = ref<Accion | null>(null)

const viewerAbierto = ref(false)
const viewerActionId = ref<string>('')
const viewerImageUrl = ref<string>('')

const commentCounts = ref<Record<string, number>>({})
const ratingsByImage = ref<Record<string, EvidenceRating>>({})
const qualityStats = ref<Record<string, { avg: number; rated: number; total: number }>>({})

const severidadPorPromedio = (avg: number) =>
  avg >= 9 ? 'success' : avg >= 7 ? 'info' : avg >= 5 ? 'warning' : 'danger'

const calcularStats = (accion: Accion, ratings: Record<string, EvidenceRating>) => {
  const total = accion.imagenes?.length || 0
  const scores = (accion.imagenes || []).map(u => ratings[u]?.score).filter((n): n is number => typeof n === 'number')
  const rated = scores.length
  const avg = rated ? Math.round((scores.reduce((a, b) => a + b, 0) / rated) * 10) / 10 : 0
  return { avg, rated, total }
}

async function verImagenes(accion: Accion) {
  imagenesActuales.value = accion.imagenes || []
  detallesAccion.value = accion
  mostrarModal.value = true

  try {
    commentCounts.value = await $fetch(`/api/evidence-comments/counts/${accion._id}`) // { [imageUrl]: count }
  } catch { commentCounts.value = {} }

  try {
    ratingsByImage.value = await $fetch(`/api/evidence-ratings/by-action/${accion._id}`) // { [imageUrl]: {score,reason} }
  } catch { ratingsByImage.value = {} }

  qualityStats.value[accion._id] = calcularStats(accion, ratingsByImage.value)
}

function abrirViewer(actionId: string, imageUrl: string) {
  viewerActionId.value = actionId
  viewerImageUrl.value = imageUrl
  viewerAbierto.value = true
}

// ===== Calificador por imagen =====
const calificadorAbierto = ref(false)
const imgSeleccionada = ref<string>('')
const nota = ref<number>(8)
const motivo = ref<string>('')

function abrirCalificador(imgUrl: string) {
  imgSeleccionada.value = imgUrl
  const r = ratingsByImage.value[imgUrl]
  nota.value = r?.score ?? 8
  motivo.value = r?.reason ?? ''
  calificadorAbierto.value = true
}

async function guardarCalificacion() {
  if (!detallesAccion.value || !imgSeleccionada.value) return
  const payload = {
    actionId: detallesAccion.value._id,
    imageUrl: imgSeleccionada.value,
    score: Number(nota.value),
    reason: (motivo.value || '').trim()
  }
  await $fetch('/api/evidence-ratings', { method: 'POST', body: payload })
  ratingsByImage.value[imgSeleccionada.value] = { score: payload.score, reason: payload.reason }
  qualityStats.value[detallesAccion.value._id] = calcularStats(detallesAccion.value, ratingsByImage.value)
  calificadorAbierto.value = false
}
</script>

<template>
  <section class="p-6">
    <h1>Panel de calidad</h1>
    <p>{{ accionesFiltradas.length }} acciones • {{ totalEvidencias }} evidencias</p>

    <!-- Filtros -->
    <div class="flex flex-wrap gap-2 my-3">
      <span class="p-input-icon-left">
        <i class="pi pi-search" />
        <InputText v-model="busqueda" placeholder="Buscar por técnico, tipo o comentario" />
      </span>
      <Dropdown v-model="tipoSeleccionado" :options="opcionesTipo" placeholder="Tipo" showClear />
      <Calendar v-model="rangoFechas" selectionMode="range" dateFormat="dd/mm/yy" :manualInput="false" :showIcon="true" />
      <Button label="Limpiar" icon="pi pi-filter-slash" severity="secondary" outlined
              @click="() => { busqueda=''; tipoSeleccionado=null; rangoFechas=null }" />
    </div>

    <div v-if="pending">Cargando…</div>
    <div v-else-if="error" class="text-red-600">Error: {{ error.message }}</div>

    <!-- Tabla -->
    <DataTable v-else :value="accionesFiltradas" paginator :rows="10" stripedRows rowHover scrollable scrollHeight="70vh" class="p-datatable-sm">
      <Column field="tecnico" header="Técnico" style="min-width: 180px">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <div class="w-9 h-9 rounded-md grid place-items-center bg-blue-100 text-blue-900 font-bold">
              {{ (data.tecnico || '?').slice(0, 1) }}
            </div>
            <div>
              <b>{{ data.tecnico || 'Sin nombre' }}</b>
              <div class="opacity-70 text-sm">{{ data.comentario || '—' }}</div>
            </div>
          </div>
        </template>
      </Column>

      <Column field="tipo" header="Tipo/Descripción" style="min-width: 220px">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <Tag :value="data.tipo || '—'" severity="info" class="mr-2" />
            <span>{{ data.descripcion || data.tipo }}</span>
          </div>
        </template>
      </Column>

      <Column field="fecha" header="Fecha" style="min-width: 170px">
        <template #body="{ data }"><span class="font-semibold">{{ formatDate(data.fecha) }}</span></template>
      </Column>

      <Column header="Calidad" style="min-width: 190px">
        <template #body="{ data }">
          <template v-if="qualityStats[data._id]">
            <div class="flex items-center gap-2">
              <Tag :value="`${qualityStats[data._id].avg || 0}/10`" :severity="severidadPorPromedio(qualityStats[data._id].avg)" rounded />
              <small class="opacity-70">{{ qualityStats[data._id].rated }}/{{ qualityStats[data._id].total }} eval.</small>
            </div>
          </template>
          <template v-else>—</template>
        </template>
      </Column>

      <Column header="Evidencias" style="min-width: 150px">
        <template #body="{ data }">
          <Button v-if="data.imagenes?.length" :label="`Ver (${data.imagenes.length})`" icon="pi pi-images" severity="info" size="small" @click="verImagenes(data)" />
          <span v-else class="opacity-60">—</span>
        </template>
      </Column>

      <Column field="estado" header="Estado" style="min-width: 130px">
        <template #body="{ data }"><Tag :value="data.estado || '—'" :severity="colorEstado(data.estado)" rounded /></template>
      </Column>
    </DataTable>

    <!-- Modal de evidencias -->
    <Dialog v-model:visible="mostrarModal"
            :header="detallesAccion ? `Evidencias — ${detallesAccion.tecnico} (${detallesAccion.tipo})` : 'Evidencias'"
            modal :style="{ width: '60vw', maxWidth: '1100px' }" maximizable>
      <div v-if="imagenesActuales.length" class="grid gap-4 grid-cols-2 md:grid-cols-3">
        <div v-for="img in imagenesActuales" :key="img" class="relative">
          <img :src="img" class="w-full aspect-[4/3] object-cover rounded-lg cursor-zoom-in"
               @click="abrirViewer(detallesAccion?._id as string, img)" />
          <span v-if="commentCounts[img]" class="absolute right-2 top-2 text-xs font-bold bg-sky-500 text-white px-2 py-0.5 rounded-full">💬 {{ commentCounts[img] }}</span>
          <span v-if="ratingsByImage[img]?.score" class="absolute left-2 top-2 text-xs font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full">⭐ {{ ratingsByImage[img].score }}/10</span>
          <button class="absolute right-2 bottom-2 bg-slate-900/70 text-white text-xs font-bold px-3 py-1 rounded-full border border-white/20" type="button" @click.stop="abrirCalificador(img)">Calificar</button>
        </div>
      </div>
      <div v-else class="text-center opacity-70">No hay imágenes</div>
    </Dialog>

    <!-- Visor + comentarios (tu componente) -->
    <EvidenceViewer v-model="viewerAbierto" :actionId="viewerActionId" :imageUrl="viewerImageUrl"
                    @comment-added="(img) => { commentCounts[img] = (commentCounts[img] || 0) + 1 }" />

    <!-- Calificador -->
    <Dialog v-model:visible="calificadorAbierto" modal header="Calificar evidencia" :style="{ width: '40rem', maxWidth: '95vw' }">
      <div v-if="imgSeleccionada" class="p-fluid">
        <div class="mb-3">
          <small class="opacity-70">Imagen</small>
          <div class="flex items-center gap-2">
            <img :src="imgSeleccionada" alt="preview" style="width:72px;height:54px;object-fit:cover;border-radius:8px" />
            <span class="opacity-70 break-all">{{ imgSeleccionada }}</span>
          </div>
        </div>

        <div class="mb-3">
          <label class="font-bold mb-1 block">Puntuación: {{ nota }}/10</label>
          <Slider v-model="nota" :min="1" :max="10" :step="1" />
        </div>

        <div class="mb-3">
          <label class="font-bold mb-1 block">Motivo / Observaciones</label>
          <Textarea v-model="motivo" rows="5" autoResize />
        </div>

        <div class="flex justify-end gap-2">
          <Button label="Cancelar" severity="secondary" outlined @click="calificadorAbierto = false" />
          <Button label="Guardar" icon="pi pi-check" severity="success" @click="guardarCalificacion" />
        </div>
      </div>
    </Dialog>
  </section>
</template>
