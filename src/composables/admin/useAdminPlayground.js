import { computed, reactive, ref, watch } from 'vue';
import { useToastStore } from '../../stores/toast';
import { API_BASE, getToken } from './adminApi';
import { useAdminLogs } from './useAdminLogs';

const playgroundUsers = ref([]);
const playgroundPosts = ref([]);
const playgroundLoading = ref(false);
const playgroundError = ref('');
const playgroundFilterUserId = ref(null);
const playgroundSearch = ref('');
const expandedReactions = reactive({});
const expandedComments = reactive({});

const pgUserSearch = ref('');
const pgUserStatusFilter = ref('all');
const pgUserSort = ref('recent');
const pgUserPage = ref(1);
const PG_USERS_PER_PAGE = 8;

const pgPostPage = ref(1);
const PG_POSTS_PER_PAGE = 10;

const pgPrivateMediaUrls = reactive({});
const pgPrivateMediaLoading = reactive({});

const isAdminPgPrivateMedia = (url) => Boolean(url && url.includes('/v1/playground/media/'));

const resolveAdminPgMediaSrc = (post) => {
  if (!post?.media_url) return '';
  if (isAdminPgPrivateMedia(post.media_url)) {
    return pgPrivateMediaUrls[post.media_file_id] || '';
  }
  return post.media_url;
};

const clearAdminPgMediaCache = () => {
  Object.keys(pgPrivateMediaUrls).forEach((fid) => {
    URL.revokeObjectURL(pgPrivateMediaUrls[fid]);
    delete pgPrivateMediaUrls[fid];
  });
  Object.keys(pgPrivateMediaLoading).forEach((fid) => {
    delete pgPrivateMediaLoading[fid];
  });
};

const ensureAdminPgPrivateMedia = (items) => {
  const token = getToken();
  if (!token || !Array.isArray(items)) return;
  for (const post of items) {
    if (!post?.media_url || !post.media_file_id || !isAdminPgPrivateMedia(post.media_url)) continue;
    const fid = post.media_file_id;
    if (pgPrivateMediaUrls[fid] || pgPrivateMediaLoading[fid]) continue;
    pgPrivateMediaLoading[fid] = true;
    fetch(post.media_url, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        pgPrivateMediaUrls[fid] = URL.createObjectURL(blob);
      })
      .catch(() => {})
      .finally(() => {
        pgPrivateMediaLoading[fid] = false;
      });
  }
};

const REACTION_EMOJI_MAP = {
  like: '👍',
  love: '❤️',
  haha: '😂',
  wow: '😮',
  fire: '🔥',
};
const reactionEmoji = (type) => REACTION_EMOJI_MAP[type] || '👍';
const formatReactionSummary = (bd = {}) =>
  Object.entries(bd)
    .filter(([, cnt]) => Number(cnt) > 0)
    .map(([k, cnt]) => `${reactionEmoji(k)} ${cnt}`)
    .join(' · ');

const toggleExpandReactions = (postId) => {
  expandedReactions[postId] = !expandedReactions[postId];
};
const toggleExpandComments = (postId) => {
  expandedComments[postId] = !expandedComments[postId];
};

const filteredPlaygroundUsers = computed(() => {
  const q = pgUserSearch.value.trim().toLowerCase();
  const status = pgUserStatusFilter.value;
  let list = playgroundUsers.value.filter((u) => {
    if (status !== 'all' && u.status !== status) return false;
    if (q) {
      const hay = `${u.name || ''} ${u.email || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (pgUserSort.value === 'posts') {
    list = [...list].sort((a, b) => (b.posts_count || 0) - (a.posts_count || 0));
  } else if (pgUserSort.value === 'likes') {
    list = [...list].sort((a, b) => (b.reactions_received_count || 0) - (a.reactions_received_count || 0));
  }
  return list;
});

const pgUserTotalPages = computed(() =>
  Math.max(1, Math.ceil(filteredPlaygroundUsers.value.length / PG_USERS_PER_PAGE))
);

const paginatedPlaygroundUsers = computed(() => {
  const safePage = Math.min(pgUserPage.value, pgUserTotalPages.value);
  const start = (safePage - 1) * PG_USERS_PER_PAGE;
  return filteredPlaygroundUsers.value.slice(start, start + PG_USERS_PER_PAGE);
});

const pgPostTotalPages = computed(() =>
  Math.max(1, Math.ceil(playgroundPosts.value.length / PG_POSTS_PER_PAGE))
);

const paginatedPlaygroundPosts = computed(() => {
  const safePage = Math.min(pgPostPage.value, pgPostTotalPages.value);
  const start = (safePage - 1) * PG_POSTS_PER_PAGE;
  return playgroundPosts.value.slice(start, start + PG_POSTS_PER_PAGE);
});

watch([pgUserSearch, pgUserStatusFilter, pgUserSort], () => {
  pgUserPage.value = 1;
});

export function useAdminPlayground() {
  const toast = useToastStore();
  const { fetchActivityLogs } = useAdminLogs();

  const fetchPlaygroundUsersAdmin = async () => {
    const token = getToken();
    if (!token) return;
    const res = await fetch(`${API_BASE}/v1/playground/admin/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    playgroundUsers.value = data.users || [];
  };

  const fetchPlaygroundPostsAdmin = async () => {
    const token = getToken();
    if (!token) return;
    const params = new URLSearchParams();
    if (playgroundFilterUserId.value) params.set('user_id', String(playgroundFilterUserId.value));
    if (playgroundSearch.value.trim()) params.set('q', playgroundSearch.value.trim());
    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`${API_BASE}/v1/playground/admin/posts${qs}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    playgroundPosts.value = data.items || [];
    pgPostPage.value = 1;
    ensureAdminPgPrivateMedia(playgroundPosts.value);
  };

  const fetchPlaygroundAdmin = async () => {
    playgroundLoading.value = true;
    playgroundError.value = '';
    try {
      await Promise.all([fetchPlaygroundUsersAdmin(), fetchPlaygroundPostsAdmin()]);
    } catch (err) {
      playgroundError.value = err.message || 'Gagal memuat data Playground.';
    } finally {
      playgroundLoading.value = false;
    }
  };

  const filterPlaygroundByUser = (pu) => {
    playgroundFilterUserId.value = pu.id;
    fetchPlaygroundPostsAdmin();
  };

  const togglePlaygroundUserStatus = async (pu) => {
    const token = getToken();
    if (!token) return;
    const nextStatus = pu.status === 'active' ? 'banned' : 'active';
    const label = nextStatus === 'banned' ? 'blokir' : 'aktifkan kembali';
    if (!window.confirm(`Yakin ingin ${label} akun ${pu.email}?`)) return;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/admin/users/${pu.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      pu.status = data.status || nextStatus;
      toast.showToast(`Status ${pu.email} diubah menjadi ${pu.status}.`);
      await fetchActivityLogs();
    } catch (err) {
      toast.showToast(err.message || 'Gagal memperbarui status user.');
    }
  };

  const deletePlaygroundPostAdmin = async (post) => {
    const token = getToken();
    if (!token) return;
    if (!window.confirm(`Hapus permanen post #${post.id} oleh ${post.author?.name || post.author?.email}?`)) return;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/admin/posts/${post.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok && res.status !== 204) throw new Error(`HTTP ${res.status}`);
      playgroundPosts.value = playgroundPosts.value.filter((p) => p.id !== post.id);
      toast.showToast(`Post #${post.id} dihapus.`);
      await Promise.all([fetchPlaygroundUsersAdmin(), fetchActivityLogs()]);
    } catch (err) {
      toast.showToast(err.message || 'Gagal menghapus post.');
    }
  };

  const deletePlaygroundCommentAdmin = async (post, cm) => {
    const token = getToken();
    if (!token) return;
    if (!window.confirm(`Hapus komentar oleh ${cm.author_name}?`)) return;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/admin/comments/${cm.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok && res.status !== 204) throw new Error(`HTTP ${res.status}`);
      post.comments = post.comments.filter((c) => c.id !== cm.id);
      post.comments_count = post.comments.length;
      toast.showToast('Komentar dihapus.');
      await Promise.all([fetchPlaygroundUsersAdmin(), fetchActivityLogs()]);
    } catch (err) {
      toast.showToast(err.message || 'Gagal menghapus komentar.');
    }
  };

  return {
    playgroundUsers,
    playgroundPosts,
    playgroundLoading,
    playgroundError,
    playgroundFilterUserId,
    playgroundSearch,
    expandedReactions,
    expandedComments,
    pgUserSearch,
    pgUserStatusFilter,
    pgUserSort,
    pgUserPage,
    pgPostPage,
    filteredPlaygroundUsers,
    pgUserTotalPages,
    paginatedPlaygroundUsers,
    pgPostTotalPages,
    paginatedPlaygroundPosts,
    reactionEmoji,
    formatReactionSummary,
    toggleExpandReactions,
    toggleExpandComments,
    resolveAdminPgMediaSrc,
    clearAdminPgMediaCache,
    fetchPlaygroundUsersAdmin,
    fetchPlaygroundPostsAdmin,
    fetchPlaygroundAdmin,
    filterPlaygroundByUser,
    togglePlaygroundUserStatus,
    deletePlaygroundPostAdmin,
    deletePlaygroundCommentAdmin,
  };
}
