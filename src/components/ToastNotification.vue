<template>
  <div
    id="toast"
    class="toast-notification"
    :class="{ show: toast.visible }"
    role="status"
    aria-live="polite"
  >
    {{ toast.message }}
  </div>
</template>

<script setup>
import { useToastStore } from '../stores/toast';

const toast = useToastStore();
</script>
