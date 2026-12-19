import { reactive, ref } from 'vue';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { useToastStore } from '../../stores/toast';
import { API_BASE, getToken } from './adminApi';
import { useAdminLogs } from './useAdminLogs';

const docsList = ref([]);
const docsLoading = ref(false);
const docsLoadingMore = ref(false);
const docsHasMore = ref(false);
const docsNextCursor = ref(null);
const docsSaving = ref(false);
const docsError = ref('');
const docFormOpen = ref(false);
const docPreviewMode = ref(false);
const docSlugTouched = ref(false);
const docForm = reactive({
  id: null,
  slug: '',
  title: '',
  category: 'Umum',
  badge: 'DOC',
  summary: '',
  content_md: '',
  sort_order: 100,
  published: true,
});

const slugifyDoc = (str) =>
  String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const renderDocPreview = (md) => DOMPurify.sanitize(marked.parse(md || '*Belum ada konten Markdown.*'));

export function useAdminDocs() {
  const toast = useToastStore();
  const { fetchActivityLogs } = useAdminLogs();

  const DOCS_PAGE_LIMIT = 50;

  const fetchDocsPage = async (append = false) => {
    const token = getToken();
    if (!token) return;
    if (append && (!docsNextCursor.value || docsLoadingMore.value || docsLoading.value)) return;
    if (append) {
      docsLoadingMore.value = true;
    } else {
      docsLoading.value = true;
    }
    docsError.value = '';
    try {
      const params = new URLSearchParams({ all: 'true', limit: String(DOCS_PAGE_LIMIT) });
      if (append && docsNextCursor.value) params.set('cursor', String(docsNextCursor.value));
      const res = await fetch(`${API_BASE}/v1/docs?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const incoming = Array.isArray(data.items) ? data.items : [];
      if (append) {
        const seen = new Set(docsList.value.map((d) => d.id));
        docsList.value = [...docsList.value, ...incoming.filter((d) => !seen.has(d.id))];
      } else {
        docsList.value = incoming;
      }
      docsNextCursor.value = data.next_cursor || null;
      docsHasMore.value = Boolean(data.has_more && data.next_cursor);
    } catch (err) {
      docsError.value = err.message || 'Gagal memuat daftar dokumentasi.';
    } finally {
      docsLoading.value = false;
      docsLoadingMore.value = false;
    }
  };

  const fetchDocsAdmin = () => fetchDocsPage(false);
  const loadMoreDocsAdmin = () => fetchDocsPage(true);

  const openNewDocForm = () => {
    const maxOrder = docsList.value.reduce((acc, d) => Math.max(acc, d.sort_order || 0), 0);
    Object.assign(docForm, {
      id: null,
      slug: '',
      title: '',
      category: 'Umum',
      badge: 'DOC',
      summary: '',
      content_md: '',
      sort_order: maxOrder + 10,
      published: true,
    });
    docSlugTouched.value = false;
    docPreviewMode.value = false;
    docFormOpen.value = true;
    docsError.value = '';
  };

  const openEditDocForm = (doc) => {
    Object.assign(docForm, {
      id: doc.id,
      slug: doc.slug,
      title: doc.title,
      category: doc.category || 'Umum',
      badge: doc.badge || 'DOC',
      summary: doc.summary || '',
      content_md: doc.content_md || '',
      sort_order: doc.sort_order ?? 0,
      published: Boolean(doc.published),
    });
    docSlugTouched.value = true;
    docPreviewMode.value = false;
    docFormOpen.value = true;
    docsError.value = '';
  };

  const closeDocForm = () => {
    docFormOpen.value = false;
  };

  const onDocTitleInput = () => {
    if (!docForm.id && !docSlugTouched.value) {
      docForm.slug = slugifyDoc(docForm.title);
    }
  };

  const saveDocSection = async () => {
    const token = getToken();
    if (!token) return;
    if (!docForm.title.trim() || !docForm.slug.trim() || !docForm.content_md.trim()) {
      docsError.value = 'Judul, slug, dan konten Markdown wajib diisi.';
      return;
    }
    docsSaving.value = true;
    docsError.value = '';
    try {
      const isEdit = Boolean(docForm.id);
      const url = isEdit ? `${API_BASE}/v1/docs/${docForm.id}` : `${API_BASE}/v1/docs`;
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          slug: docForm.slug.trim(),
          title: docForm.title.trim(),
          category: docForm.category.trim() || 'Umum',
          badge: docForm.badge.trim() || 'DOC',
          summary: docForm.summary.trim(),
          content_md: docForm.content_md,
          sort_order: Number(docForm.sort_order) || 0,
          published: Boolean(docForm.published),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Gagal menyimpan (HTTP ${res.status})`);
      toast.showToast(isEdit ? 'Section dokumentasi diperbarui!' : 'Section dokumentasi ditambahkan!');
      docFormOpen.value = false;
      await Promise.all([fetchDocsAdmin(), fetchActivityLogs()]);
    } catch (err) {
      docsError.value = err.message || 'Gagal menyimpan section dokumentasi.';
    } finally {
      docsSaving.value = false;
    }
  };

  const toggleDocPublished = async (doc) => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/v1/docs/${doc.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          slug: doc.slug,
          title: doc.title,
          category: doc.category,
          badge: doc.badge,
          summary: doc.summary,
          content_md: doc.content_md,
          sort_order: doc.sort_order,
          published: !doc.published,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      toast.showToast(!doc.published ? 'Section dipublikasikan!' : 'Section diubah menjadi Draft.');
      await fetchDocsAdmin();
    } catch (err) {
      toast.showToast(err.message || 'Gagal mengubah status publish.');
    }
  };

  const deleteDocSection = async (doc) => {
    const token = getToken();
    if (!token) return;
    if (!window.confirm(`Hapus section dokumentasi "${doc.title}"?`)) return;
    try {
      const res = await fetch(`${API_BASE}/v1/docs/${doc.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok && res.status !== 204) throw new Error(`HTTP ${res.status}`);
      docsList.value = docsList.value.filter((d) => d.id !== doc.id);
      toast.showToast('Section dokumentasi dihapus.');
      await fetchActivityLogs();
    } catch (err) {
      toast.showToast(err.message || 'Gagal menghapus section.');
    }
  };

  const resetDefaultDocs = async () => {
    const token = getToken();
    if (!token) return;
    if (!window.confirm('Reset seluruh dokumentasi di PostgreSQL ke konten default? Perubahan custom akan ditimpa.')) return;
    docsSaving.value = true;
    docsError.value = '';
    try {
      const res = await fetch(`${API_BASE}/v1/docs/reset-defaults`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      docsList.value = Array.isArray(data.items) ? data.items : [];
      toast.showToast('Dokumentasi di-reset ke konten default!');
      await fetchActivityLogs();
    } catch (err) {
      docsError.value = err.message || 'Gagal mereset dokumentasi.';
    } finally {
      docsSaving.value = false;
    }
  };

  return {
    docsList,
    docsLoading,
    docsLoadingMore,
    docsHasMore,
    docsSaving,
    docsError,
    docFormOpen,
    docPreviewMode,
    docSlugTouched,
    docForm,
    slugifyDoc,
    renderDocPreview,
    fetchDocsAdmin,
    loadMoreDocsAdmin,
    openNewDocForm,
    openEditDocForm,
    closeDocForm,
    onDocTitleInput,
    saveDocSection,
    toggleDocPublished,
    deleteDocSection,
    resetDefaultDocs,
  };
}
