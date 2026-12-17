<template>
  <RouterView />
</template>

<script setup>
import { watch } from 'vue';
import { hasText, useSiteStore } from './stores/site';
import { resolveAssetUrl } from './utils/assets';

const store = useSiteStore();

watch(
  () => store.data.brand?.favicon,
  (val) => {
    if (typeof document === 'undefined' || !hasText(val)) return;
    const href = resolveAssetUrl(val.trim());
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = href;
  },
  { immediate: true }
);
</script>
