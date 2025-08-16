<template>
  <section class="p-6">
    <h1>Resumen de Evidencias</h1>

    <div v-if="pending">Cargando acciones…</div>
    <div v-else-if="error" class="text-red-600">
      Error: {{ error.message || 'No se pudo cargar' }}
    </div>
    <table v-else class="min-w-full border-collapse">
      <thead>
        <tr class="border-b">
          <th class="px-2 py-1">Técnico</th>
          <th class="px-2 py-1">Tipo</th>
          <th class="px-2 py-1">Fecha</th>
          <th class="px-2 py-1">Comentario</th>
          <th class="px-2 py-1"># Imágenes</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in data" :key="item._id" class="border-b">
          <td class="px-2 py-1">{{ item.tecnico }}</td>
          <td class="px-2 py-1">{{ item.tipo }}</td>
          <td class="px-2 py-1">{{ new Date(item.fecha).toLocaleString() }}</td>
          <td class="px-2 py-1">{{ item.comentario }}</td>
          <td class="px-2 py-1">{{ item.imagenes.length }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script setup lang="ts">
const { data, pending, error } = await useFetch('/api/actions')
</script>

<style scoped>
table {
  border: 1px solid #ccc;
  border-radius: 4px;
  overflow: hidden;
}
th, td {
  text-align: left;
}
th {
  background-color: #f9f9f9;
}
tr:nth-child(even) {
  background-color: #f2f2f2;
}
tr:hover {
  background-color: #e0e0e0;
}
</style>