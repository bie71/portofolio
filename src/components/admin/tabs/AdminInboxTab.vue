<template>
          <section class="adm-card adm-section">
            <div class="adm-section-head">
              <div>
                <h2 class="adm-section-title">Pesan Masuk</h2>
                <p class="adm-section-sub">
                  Daftar pesan dari formulir kontak beserta status notifikasi Telegram.
                </p>
              </div>
              <button
                type="button"
                :disabled="messagesLoading"
                class="adm-btn adm-btn-accent"
                @click="fetchContactMessages"
              >
                {{ messagesLoading ? 'Memuat...' : 'Muat Ulang' }}
              </button>
            </div>

            <div v-if="messagesError" class="adm-alert-error mb-4">
              {{ messagesError }}
            </div>

            <div v-if="!messagesLoading && contactMessages.length === 0" class="adm-empty">
              Belum ada pesan kontak yang masuk.
            </div>

            <div v-else class="adm-stack">
              <article v-for="msg in contactMessages" :key="msg.id" class="adm-subcard">
                <div class="adm-msg-top">
                  <div>
                    <div class="adm-msg-title-row">
                      <h3 class="adm-item-title">{{ msg.nama }}</h3>
                      <span
                        class="adm-pill"
                        :class="msg.telegram_sent ? 'adm-pill-emerald' : 'adm-pill-amber'"
                      >
                        {{ msg.telegram_sent ? 'Telegram Terkirim' : 'Telegram Pending' }}
                      </span>
                    </div>
                    <div class="adm-meta-row">
                      <a :href="`mailto:${msg.email}`" class="adm-link">{{ msg.email }}</a>
                      <span>•</span>
                      <span>{{ msg.telepon }}</span>
                      <span>•</span>
                      <span class="adm-mono">IP: {{ msg.remote_ip }}</span>
                      <span>•</span>
                      <span>{{ formatDate(msg.created_at) }}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    class="adm-btn adm-btn-danger-outline adm-btn-xs"
                    @click="deleteMessage(msg.id)"
                  >
                    Hapus
                  </button>
                </div>
                <p class="adm-msg-body">{{ msg.pesan }}</p>
              </article>

              <div v-if="messagesHasMore" style="display:flex;justify-content:center;margin-top:1rem">
                <button
                  type="button"
                  class="adm-btn adm-btn-ghost adm-btn-xs"
                  :disabled="messagesLoadingMore"
                  @click="loadMoreContactMessages"
                >
                  {{ messagesLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Pesan' }}
                </button>
              </div>
            </div>
          </section>
</template>

<script setup>
import { useAdminInbox } from '../../../composables/admin/useAdminInbox';
import { formatDate } from '../../../composables/admin/adminFormat';

const {
  contactMessages,
  messagesLoading,
  messagesLoadingMore,
  messagesHasMore,
  messagesError,
  fetchContactMessages,
  loadMoreContactMessages,
  deleteMessage,
} = useAdminInbox();
</script>
