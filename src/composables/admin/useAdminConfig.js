import { computed, ref } from 'vue';
import { useSiteStore } from '../../stores/site';
import { useToastStore } from '../../stores/toast';
import { getToken } from './adminApi';
import { useAdminLogs } from './useAdminLogs';

const savingConfig = ref(false);
const iconOptions = ['github', 'instagram', 'facebook', 'discord', 'linkedin', 'external'];

const uniqueId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

export function useAdminConfig() {
  const store = useSiteStore();
  const toast = useToastStore();
  const { fetchActivityLogs } = useAdminLogs();

  const confirmClearSection = (sectionKey, label) => {
    if (!window.confirm(`Kosongkan seluruh isi section "${label}"? Section dan menunya akan hilang di situs publik setelah Anda klik "Simpan Perubahan".`)) {
      return;
    }
    store.clearSection(sectionKey);
    toast.showToast(`Section "${label}" dikosongkan. Klik "Simpan Perubahan" untuk menerapkan ke situs.`);
  };

  const addTypingRole = () => store.data.hero.typingRoles.push('');
  const removeTypingRole = (index) => store.data.hero.typingRoles.splice(index, 1);

  const addHeroStat = () => store.data.hero.stats.push({ number: '', label: '' });
  const removeHeroStat = (index) => store.data.hero.stats.splice(index, 1);

  const addFloatingBadge = () => {
    store.data.hero.floatingBadges.push({
      id: uniqueId('badge'),
      title: 'Badge Baru',
      sub: '',
      type: 'top-left',
      icon: 'server',
    });
  };
  const removeFloatingBadge = (index) => store.data.hero.floatingBadges.splice(index, 1);

  const addAboutParagraph = () => store.data.about.narrativeParagraphs.push('');
  const removeAboutParagraph = (index) => store.data.about.narrativeParagraphs.splice(index, 1);

  const addBentoFeature = () => {
    store.data.about.bentoFeatures.push({
      id: uniqueId('feature'),
      title: 'Fitur Baru',
      desc: '',
      tags: [],
      icon: 'server',
      color: '#38bdf8',
    });
  };
  const removeBentoFeature = (index) => store.data.about.bentoFeatures.splice(index, 1);
  const updateBentoTags = (feat, raw) => {
    feat.tags = String(raw || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  };

  const addSkillCategory = () => {
    store.data.skills.categories.push({
      id: uniqueId('skill-cat'),
      title: 'Kategori Baru',
      icon: 'code',
      skills: [{ name: 'Teknologi Baru', badge: '' }],
    });
  };
  const removeSkillCategory = (index) => store.data.skills.categories.splice(index, 1);
  const addSkillItem = (cat) => {
    if (!Array.isArray(cat.skills)) cat.skills = [];
    cat.skills.push({ name: '', badge: '' });
  };
  const removeSkillItem = (cat, index) => cat.skills.splice(index, 1);

  const addSocial = () => {
    store.data.socials.push({ id: uniqueId('social'), label: '', url: '', icon: 'external' });
  };
  const removeSocial = (index) => store.data.socials.splice(index, 1);

  const portfolioCategoryOptions = computed(() => {
    const custom = (store.data.portfolio.categories || []).filter((c) => c?.id && c.id !== 'all');
    if (custom.length > 0) return custom;
    return [
      { id: 'rust', label: 'Rust & Infra' },
      { id: 'go', label: 'Golang' },
      { id: 'java', label: 'Java' },
      { id: 'mobile', label: 'Mobile & Offline' },
      { id: 'web', label: 'Web & Frontend' },
    ];
  });

  const addPortfolioCategory = () => {
    store.data.portfolio.categories.push({ id: uniqueId('cat'), label: 'Kategori Baru' });
  };
  const removePortfolioCategory = (index) => store.data.portfolio.categories.splice(index, 1);

  const addPortfolio = () => {
    store.data.portfolio.items.push({
      id: uniqueId('project'),
      title: 'Project Baru',
      description: '',
      image: '',
      link: '',
      category: portfolioCategoryOptions.value[0]?.id || 'web',
      categoryLabel: '',
      tags: [],
    });
  };
  const removePortfolio = (index) => store.data.portfolio.items.splice(index, 1);
  const updateItemTags = (item, raw) => {
    item.tags = String(raw || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  };

  const addBlog = () => {
    store.data.blog.items.push({
      id: uniqueId('blog'),
      title: 'Judul Baru',
      category: 'Programming',
      readTime: '5 menit baca',
      label: 'Rekomendasi',
      description: '',
      image: '',
      link: '',
    });
  };
  const removeBlog = (index) => store.data.blog.items.splice(index, 1);

  const addNavLink = () => {
    store.data.navLinks.push({
      id: uniqueId('nav'),
      label: 'Menu Baru',
      href: '',
      to: '',
      children: [],
    });
  };
  const removeNavLink = (index) => store.data.navLinks.splice(index, 1);
  const moveNavLink = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= store.data.navLinks.length) return;
    const [item] = store.data.navLinks.splice(index, 1);
    store.data.navLinks.splice(target, 0, item);
  };
  const addNavChild = (navIndex) => {
    const item = store.data.navLinks[navIndex];
    if (!item) return;
    if (!Array.isArray(item.children)) item.children = [];
    item.children.push({
      id: uniqueId('subnav'),
      label: 'Sub-menu Baru',
      href: '',
      to: '',
    });
  };
  const removeNavChild = (navIndex, childIndex) => {
    const item = store.data.navLinks[navIndex];
    if (!item || !Array.isArray(item.children)) return;
    item.children.splice(childIndex, 1);
  };

  const addField = () => {
    store.data.contact.fields.push({
      id: uniqueId('field'),
      label: 'Field Baru',
      name: 'field_baru',
      type: 'text',
      placeholder: '',
      required: false,
    });
  };
  const removeField = (index) => store.data.contact.fields.splice(index, 1);

  const saveSiteConfig = async () => {
    const token = getToken();
    if (!token || savingConfig.value) return;
    savingConfig.value = true;
    try {
      await store.saveRemoteConfig(token);
      toast.showToast('Perubahan berhasil disimpan ke server dan langsung live!');
      await fetchActivityLogs();
    } catch (err) {
      toast.showToast(err.message || 'Gagal menyimpan perubahan.');
    } finally {
      savingConfig.value = false;
    }
  };

  const resetSite = async () => {
    const token = getToken();
    if (!token || savingConfig.value) return;
    if (!window.confirm('Reset seluruh konten situs ke default bawaan?')) return;
    savingConfig.value = true;
    try {
      await store.resetRemoteConfig(token);
      toast.showToast('Konten situs berhasil di-reset ke default.');
      await fetchActivityLogs();
    } catch (err) {
      toast.showToast(err.message || 'Gagal mereset konfigurasi.');
    } finally {
      savingConfig.value = false;
    }
  };

  return {
    store,
    savingConfig,
    iconOptions,
    portfolioCategoryOptions,
    confirmClearSection,
    addTypingRole,
    removeTypingRole,
    addHeroStat,
    removeHeroStat,
    addFloatingBadge,
    removeFloatingBadge,
    addAboutParagraph,
    removeAboutParagraph,
    addBentoFeature,
    removeBentoFeature,
    updateBentoTags,
    addSkillCategory,
    removeSkillCategory,
    addSkillItem,
    removeSkillItem,
    addSocial,
    removeSocial,
    addPortfolioCategory,
    removePortfolioCategory,
    addPortfolio,
    removePortfolio,
    updateItemTags,
    addBlog,
    removeBlog,
    addNavLink,
    removeNavLink,
    moveNavLink,
    addNavChild,
    removeNavChild,
    addField,
    removeField,
    saveSiteConfig,
    resetSite,
  };
}
