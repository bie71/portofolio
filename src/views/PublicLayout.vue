<template>
  <div class="site-wrapper relative min-h-screen selection:bg-cyan-500 selection:text-white">
    <!-- Ambient Background Lighting & Grid -->
    <AmbientBackground />

    <!-- Navigation Header -->
    <HeaderNav />

    <!-- Main Content -->
    <main id="main-content">
      <HeroSection v-if="siteStore.sectionVisibility.hero" />
      <AboutSection v-if="siteStore.sectionVisibility.about" />
      <SkillsSection v-if="siteStore.sectionVisibility.skills" />
      <PortfolioSection v-if="siteStore.sectionVisibility.portfolio" />
      <BlogSection v-if="siteStore.sectionVisibility.blog" />
      <ContactSection v-if="siteStore.sectionVisibility.contact" />
    </main>

    <!-- Footer -->
    <FooterSection v-if="siteStore.hasFooterContent" />

    <!-- Toast Notification -->
    <ToastNotification />
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import AmbientBackground from '../components/AmbientBackground.vue';
import HeaderNav from '../components/HeaderNav.vue';
import HeroSection from '../components/HeroSection.vue';
import AboutSection from '../components/AboutSection.vue';
import SkillsSection from '../components/SkillsSection.vue';
import PortfolioSection from '../components/PortfolioSection.vue';
import BlogSection from '../components/BlogSection.vue';
import ContactSection from '../components/ContactSection.vue';
import FooterSection from '../components/FooterSection.vue';
import ToastNotification from '../components/ToastNotification.vue';
import { useSiteStore } from '../stores/site';
import { useThemeStore } from '../stores/theme';

const siteStore = useSiteStore();
const themeStore = useThemeStore();

onMounted(() => {
  themeStore.initTheme();
  siteStore.loadRemoteConfig();
});
</script>

<style scoped>
.site-wrapper {
  background-color: var(--bg-base);
  background-image: var(--bg-gradient);
  background-attachment: fixed;
  color: var(--text-main);
  transition: background-color var(--transition-normal), color var(--transition-normal);
}

#main-content {
  position: relative;
  z-index: 1;
}
</style>
