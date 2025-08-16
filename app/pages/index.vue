<!-- app/pages/index.vue -->
<template>
  <CalidadView />
</template>

<script setup>
</script>


<style scoped>
h1 {
    color: #4a90e2;
}
p {
    margin-top: 0.5rem;
    font-size: 1.2rem;
}
button {
    margin-top: 1rem;
}
button:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(74, 144, 226, 0.5);
}
button:hover {
    background-color: #4a90e2;
    color: white;
}
table {
    width: 100%;
    border-collapse: collapse;
}
th, td {
    padding: 0.5rem;
    border: 1px solid #ddd;
}
</style>
