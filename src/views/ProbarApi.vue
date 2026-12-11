
<script setup lang="ts">
import { ref, onMounted } from 'vue';
import api from '@/api';
import type { testResponse } from '@/types/response/testResponse';

const message = ref<testResponse | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);

const getMessage = async (): Promise<void> => {
    loading.value = true;
    error.value = null;

    try {
        message.value = await api.test.testApi();
        console.log(message);
    } catch (err) {
        console.error("Error al consultar la API:", err);
        error.value = "No fue posible obtener la información.";
    } finally {
        loading.value = false;
    }
};

onMounted(getMessage);
</script>

<template>
    <main>
        <h1>Prueba de API</h1>

        <p v-if="loading">
            Cargando información...
        </p>

        <p v-else-if="error">
            {{ error }}
        </p>

        <h2 v-else-if="message">
            {{ message.message }}
        </h2>

        <p v-else>
            No hay información disponible.
        </p>

        <button @click="getMessage" :disabled="loading">
            Recargar
        </button>
    </main>
</template>
