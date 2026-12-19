<template>
          <div class="adm-stack-lg">
            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">User Playground (Google Sign-In)</h2>
                  <p class="adm-section-sub">
                    Pantau akun Google yang terdaftar, foto profil, statistik post/like/komentar, dan moderasi status akun.
                  </p>
                </div>
                <div class="adm-inline-actions">
                  <input
                    v-model="pgUserSearch"
                    type="search"
                    class="form-input"
                    style="max-width:210px"
                    placeholder="Cari nama / email..."
                  />
                  <select v-model="pgUserStatusFilter" class="form-input" style="max-width:140px">
                    <option value="all">Semua Status</option>
                    <option value="active">Aktif</option>
                    <option value="banned">Diblokir</option>
                  </select>
                  <select v-model="pgUserSort" class="form-input" style="max-width:165px">
                    <option value="recent">Login Terakhir</option>
                    <option value="posts">Post Terbanyak</option>
                    <option value="likes">Like Terbanyak</option>
                  </select>
                  <button
                    type="button"
                    :disabled="playgroundLoading"
                    class="adm-btn adm-btn-accent"
                    @click="fetchPlaygroundAdmin"
                  >
                    {{ playgroundLoading ? 'Memuat...' : 'Muat Ulang' }}
                  </button>
                </div>
              </div>

              <div v-if="playgroundError" class="adm-alert-error mb-4">
                {{ playgroundError }}
              </div>

              <div v-if="!playgroundLoading && filteredPlaygroundUsers.length === 0" class="adm-empty">
                <p>
                  {{ playgroundUsers.length === 0 ? 'Belum ada user Google yang login ke Playground.' : 'Tidak ada user yang cocok dengan filter.' }}
                </p>
                <button
                  v-if="playgroundUsersHasMore"
                  type="button"
                  class="adm-btn adm-btn-accent adm-btn-xs"
                  style="margin-top:0.75rem"
                  :disabled="playgroundUsersLoadingMore"
                  @click="loadMorePlaygroundUsers"
                >
                  {{ playgroundUsersLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak User' }}
                </button>
              </div>

              <template v-else>
                <div class="adm-pg-users-grid">
                  <article v-for="pu in filteredPlaygroundUsers" :key="pu.id" class="adm-subcard">
                    <div class="adm-msg-top">
                      <div class="adm-pg-user-row" style="min-width:0;flex:1">
                        <img
                          v-if="pu.avatar_url"
                          :src="pu.avatar_url"
                          :alt="pu.name"
                          class="adm-pg-avatar"
                          referrerpolicy="no-referrer"
                        />
                        <div v-else class="adm-pg-avatar adm-pg-avatar-fallback">
                          {{ (pu.name || pu.email || '?').charAt(0).toUpperCase() }}
                        </div>
                        <div style="min-width:0;flex:1">
                          <div class="adm-msg-title-row">
                            <h3 class="adm-item-title adm-truncate">{{ pu.name }}</h3>
                            <span
                              class="adm-pill"
                              :class="pu.status === 'active' ? 'adm-pill-emerald' : 'adm-pill-amber'"
                            >
                              {{ pu.status === 'active' ? 'Aktif' : 'Diblokir' }}
                            </span>
                          </div>
                          <p class="adm-muted text-xs adm-truncate">{{ pu.email }}</p>
                          <div class="adm-meta-row">
                            <span>{{ pu.posts_count }} Post</span>
                            <span>• {{ pu.reactions_received_count }} Like</span>
                            <span>• {{ pu.comments_count }} Komentar</span>
                            <span>• {{ formatDate(pu.last_login_at) }}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="adm-inline-actions" style="margin-top:0.75rem;justify-content:flex-end">
                      <button
                        type="button"
                        class="adm-btn adm-btn-ghost adm-btn-xs"
                        @click="filterPlaygroundByUser(pu)"
                      >
                        Lihat Post User
                      </button>
                      <button
                        type="button"
                        class="adm-btn adm-btn-xs"
                        :class="pu.status === 'active' ? 'adm-btn-danger-outline' : 'adm-btn-accent'"
                        @click="togglePlaygroundUserStatus(pu)"
                      >
                        {{ pu.status === 'active' ? 'Blokir' : 'Aktifkan' }}
                      </button>
                    </div>
                  </article>
                </div>

                <div class="adm-pg-pagination">
                  <span class="adm-muted text-xs">
                    Menampilkan {{ filteredPlaygroundUsers.length }} user dari {{ playgroundUsers.length }} yang dimuat
                  </span>
                  <div class="adm-inline-actions">
                    <button
                      type="button"
                      class="adm-btn adm-btn-accent adm-btn-xs"
                      :disabled="playgroundUsersLoadingMore || !playgroundUsersHasMore"
                      @click="loadMorePlaygroundUsers"
                    >
                      {{ playgroundUsersLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak User' }}
                    </button>
                  </div>
                </div>
              </template>
            </section>

            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Postingan, Likes &amp; Komentar Playground</h2>
                  <p class="adm-section-sub">
                    Lihat isi post user, siapa saja yang memberi reaction/like, dan seluruh komentar yang masuk.
                  </p>
                </div>
                <div class="adm-inline-actions">
                  <select v-model="playgroundFilterUserId" class="form-input" style="max-width:220px" @change="fetchPlaygroundPostsAdmin">
                    <option :value="null">Semua User</option>
                    <option v-for="pu in playgroundUsers" :key="`flt-${pu.id}`" :value="pu.id">
                      {{ pu.name }} ({{ pu.email }})
                    </option>
                  </select>
                  <input
                    v-model="playgroundSearch"
                    type="search"
                    class="form-input"
                    style="max-width:210px"
                    placeholder="Cari teks/user..."
                    @keyup.enter="fetchPlaygroundPostsAdmin"
                  />
                  <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="fetchPlaygroundPostsAdmin">
                    Filter
                  </button>
                </div>
              </div>

              <div v-if="!playgroundLoading && playgroundPosts.length === 0" class="adm-empty">
                <p>Tidak ada postingan Playground yang cocok.</p>
                <button
                  v-if="playgroundPostsHasMore"
                  type="button"
                  class="adm-btn adm-btn-accent adm-btn-xs"
                  style="margin-top:0.75rem"
                  :disabled="playgroundPostsLoadingMore"
                  @click="loadMorePlaygroundPosts"
                >
                  {{ playgroundPostsLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Post' }}
                </button>
              </div>

              <template v-else>
                <div class="adm-stack">
                  <article v-for="post in playgroundPosts" :key="post.id" class="adm-subcard">
                  <div class="adm-msg-top">
                    <div class="adm-pg-user-row">
                      <img
                        v-if="post.author?.avatar_url"
                        :src="post.author.avatar_url"
                        :alt="post.author.name"
                        class="adm-pg-avatar"
                        referrerpolicy="no-referrer"
                      />
                      <div v-else class="adm-pg-avatar adm-pg-avatar-fallback">
                        {{ (post.author?.name || '?').charAt(0).toUpperCase() }}
                      </div>
                      <div>
                        <div class="adm-msg-title-row">
                          <h3 class="adm-item-title">{{ post.author?.name }}</h3>
                          <span class="adm-pill adm-pill-cyan">{{ post.post_type }}</span>
                          <span
                            class="adm-pill"
                            :class="
                              post.visibility === 'private'
                                ? 'adm-pill-red'
                                : post.visibility === 'friends'
                                  ? 'adm-pill-amber'
                                  : 'adm-pill-emerald'
                            "
                          >
                            {{ post.visibility || 'public' }}
                          </span>
                          <span v-if="post.style_preset" class="adm-pill adm-pill-emerald">
                            {{ post.style_preset }} · {{ post.text_style || 'classic' }} · {{ post.text_align || 'center' }}
                          </span>
                        </div>
                        <p class="adm-muted text-xs">
                          {{ post.author?.email }} • {{ formatDate(post.created_at) }} • #{{ post.id }}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      class="adm-btn adm-btn-danger-outline adm-btn-xs"
                      @click="deletePlaygroundPostAdmin(post)"
                    >
                      Hapus Post
                    </button>
                  </div>

                  <p v-if="post.content_text" class="adm-msg-body" style="margin-top:0.75rem">
                    {{ post.content_text }}
                  </p>

                  <div v-if="post.media_url" class="mt-3">
                    <img
                      v-if="resolveAdminPgMediaSrc(post)"
                      :src="resolveAdminPgMediaSrc(post)"
                      alt="Media Playground"
                      style="max-height:240px;border-radius:10px;border:1px solid var(--border-subtle)"
                      loading="lazy"
                    />
                    <span v-else class="adm-muted text-xs">🔒 Memuat gambar private...</span>
                  </div>

                  <div class="adm-pg-stats-bar">
                    <button
                      type="button"
                      class="adm-btn adm-btn-ghost adm-btn-xs"
                      @click="toggleExpandReactions(post.id)"
                    >
                      👍 {{ post.reactions_count }} Like / Reaction
                      <span v-if="post.reactions_count > 0">
                        ({{ formatReactionSummary(post.reactions_breakdown) }})
                      </span>
                    </button>
                    <button
                      type="button"
                      class="adm-btn adm-btn-ghost adm-btn-xs"
                      @click="toggleExpandComments(post.id)"
                    >
                      💬 {{ post.comments_count }} Komentar
                    </button>
                  </div>

                  <!-- Who reacted -->
                  <div v-if="expandedReactions[post.id]" class="adm-pg-drawer">
                    <p class="form-label" style="margin-bottom:0.45rem">Siapa saja yang Like / React:</p>
                    <p v-if="post.reactions_users.length === 0" class="adm-muted text-xs">
                      Belum ada reaction.
                    </p>
                    <div v-else class="adm-pg-chip-list">
                      <div v-for="ru in post.reactions_users" :key="`${post.id}-r-${ru.user_id}`" class="adm-pg-chip">
                        <img
                          v-if="ru.avatar_url"
                          :src="ru.avatar_url"
                          :alt="ru.name"
                          class="adm-pg-avatar-xs"
                          referrerpolicy="no-referrer"
                        />
                        <span>{{ reactionEmoji(ru.reaction_type) }} {{ ru.name }}</span>
                        <span class="adm-muted">({{ ru.email }})</span>
                      </div>
                    </div>
                  </div>

                  <!-- Comments list -->
                  <div v-if="expandedComments[post.id]" class="adm-pg-drawer">
                    <p class="form-label" style="margin-bottom:0.45rem">Daftar Komentar:</p>
                    <p v-if="post.comments.length === 0" class="adm-muted text-xs">
                      Belum ada komentar.
                    </p>
                    <div v-else class="adm-stack">
                      <div v-for="cm in post.comments" :key="cm.id" class="adm-pg-comment-row">
                        <div class="adm-pg-user-row" style="align-items:flex-start">
                          <img
                            v-if="cm.author_avatar_url"
                            :src="cm.author_avatar_url"
                            :alt="cm.author_name"
                            class="adm-pg-avatar-xs"
                            referrerpolicy="no-referrer"
                          />
                          <div v-else class="adm-pg-avatar-xs adm-pg-avatar-fallback">
                            {{ (cm.author_name || '?').charAt(0).toUpperCase() }}
                          </div>
                          <div>
                            <p class="text-xs font-semibold">
                              {{ cm.author_name }}
                              <span class="adm-muted font-normal">({{ cm.author_email }}) • {{ formatDate(cm.created_at) }}</span>
                            </p>
                            <p class="text-sm" style="margin-top:0.2rem;white-space:pre-wrap">{{ cm.content_text }}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          class="adm-btn adm-btn-danger-outline adm-btn-xs"
                          @click="deletePlaygroundCommentAdmin(post, cm)"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
                </div>

                <div class="adm-pg-pagination">
                  <span class="adm-muted text-xs">
                    Menampilkan {{ playgroundPosts.length }} post yang dimuat
                  </span>
                  <div class="adm-inline-actions">
                    <button
                      type="button"
                      class="adm-btn adm-btn-accent adm-btn-xs"
                      :disabled="playgroundPostsLoadingMore || !playgroundPostsHasMore"
                      @click="loadMorePlaygroundPosts"
                    >
                      {{ playgroundPostsLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Post' }}
                    </button>
                  </div>
                </div>
              </template>
            </section>
</div>
</template>

<script setup>
import { useAdminPlayground } from '../../../composables/admin/useAdminPlayground';
import { formatDate } from '../../../composables/admin/adminFormat';

const {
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
  playgroundUsersLoadingMore,
  playgroundUsersHasMore,
  playgroundPostsLoadingMore,
  playgroundPostsHasMore,
  filteredPlaygroundUsers,
  reactionEmoji,
  formatReactionSummary,
  toggleExpandReactions,
  toggleExpandComments,
  resolveAdminPgMediaSrc,
  fetchPlaygroundAdmin,
  loadMorePlaygroundUsers,
  fetchPlaygroundPostsAdmin,
  loadMorePlaygroundPosts,
  filterPlaygroundByUser,
  togglePlaygroundUserStatus,
  deletePlaygroundPostAdmin,
  deletePlaygroundCommentAdmin,
} = useAdminPlayground();
</script>
