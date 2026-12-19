<template>
          <div class="adm-stack-lg">
            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Status VPS, Resource &amp; Service Berjalan</h2>
                  <p class="adm-section-sub">
                    Monitoring real-time RAM, Swap, Storage, CPU, Database, dan seluruh service yang berjalan di VPS (khusus admin &amp; origin resmi).
                  </p>
                </div>
                <div class="adm-inline-actions">
                  <span v-if="vpsStatus?.checked_at" class="adm-muted text-xs">
                    Dicek: {{ formatDate(vpsStatus.checked_at) }}
                  </span>
                  <button
                    type="button"
                    :disabled="vpsLoading"
                    class="adm-btn adm-btn-accent"
                    @click="fetchVpsStatus"
                  >
                    {{ vpsLoading ? 'Memeriksa...' : 'Muat Ulang' }}
                  </button>
                </div>
              </div>

              <div v-if="vpsError" class="adm-alert-error mb-4">
                {{ vpsError }}
              </div>

              <div v-if="vpsLoading && !vpsStatus" class="adm-empty">
                Mengambil metrik server &amp; status service VPS...
              </div>

              <template v-else-if="vpsStatus">
                <!-- Resource Meters Grid -->
                <div class="adm-vps-grid">
                  <!-- CPU & Uptime -->
                  <div class="adm-subcard">
                    <div class="adm-msg-top" style="margin-bottom:0.5rem">
                      <span class="adm-stat-label">CPU &amp; Beban Server</span>
                      <span class="adm-pill adm-pill-cyan">{{ vpsStatus.cpu.cores }} vCPU</span>
                    </div>
                    <p class="adm-vps-big">{{ vpsStatus.cpu.usage_percent }}%</p>
                    <div class="adm-vps-bar">
                      <div
                        class="adm-vps-bar-fill"
                        :class="vpsBarClass(vpsStatus.cpu.usage_percent)"
                        :style="{ width: `${Math.min(100, vpsStatus.cpu.usage_percent)}%` }"
                      ></div>
                    </div>
                    <p class="adm-muted text-xs" style="margin-top:0.5rem">
                      Load: {{ vpsStatus.cpu.load_1m }} / {{ vpsStatus.cpu.load_5m }} / {{ vpsStatus.cpu.load_15m }}
                    </p>
                    <p class="adm-muted text-xs">
                      Uptime VPS: {{ formatDuration(vpsStatus.host_uptime_seconds) }}
                    </p>
                  </div>

                  <!-- RAM & Swap -->
                  <div class="adm-subcard">
                    <div class="adm-msg-top" style="margin-bottom:0.5rem">
                      <span class="adm-stat-label">Memori (RAM)</span>
                      <span class="adm-pill" :class="vpsStatus.memory.used_percent >= 85 ? 'adm-pill-amber' : 'adm-pill-emerald'">
                        Sisa {{ formatBytes(vpsStatus.memory.available_bytes) }}
                      </span>
                    </div>
                    <p class="adm-vps-big">{{ vpsStatus.memory.used_percent }}%</p>
                    <div class="adm-vps-bar">
                      <div
                        class="adm-vps-bar-fill"
                        :class="vpsBarClass(vpsStatus.memory.used_percent)"
                        :style="{ width: `${Math.min(100, vpsStatus.memory.used_percent)}%` }"
                      ></div>
                    </div>
                    <p class="adm-muted text-xs" style="margin-top:0.5rem">
                      Terpakai: {{ formatBytes(vpsStatus.memory.used_bytes) }} / {{ formatBytes(vpsStatus.memory.total_bytes) }}
                    </p>
                    <p class="adm-muted text-xs">
                      Swap: {{ formatBytes(vpsStatus.memory.swap_used_bytes) }} / {{ formatBytes(vpsStatus.memory.swap_total_bytes) }}
                    </p>
                  </div>

                  <!-- Storage / Disk -->
                  <div class="adm-subcard">
                    <div class="adm-msg-top" style="margin-bottom:0.5rem">
                      <span class="adm-stat-label">Storage ({{ vpsStatus.disk.mount }})</span>
                      <span class="adm-pill" :class="vpsStatus.disk.used_percent >= 85 ? 'adm-pill-amber' : 'adm-pill-emerald'">
                        Sisa {{ formatBytes(vpsStatus.disk.available_bytes) }}
                      </span>
                    </div>
                    <p class="adm-vps-big">{{ vpsStatus.disk.used_percent }}%</p>
                    <div class="adm-vps-bar">
                      <div
                        class="adm-vps-bar-fill"
                        :class="vpsBarClass(vpsStatus.disk.used_percent)"
                        :style="{ width: `${Math.min(100, vpsStatus.disk.used_percent)}%` }"
                      ></div>
                    </div>
                    <p class="adm-muted text-xs" style="margin-top:0.5rem">
                      Terpakai: {{ formatBytes(vpsStatus.disk.used_bytes) }} / {{ formatBytes(vpsStatus.disk.total_bytes) }}
                    </p>
                    <p class="adm-muted text-xs">
                      API Uptime: {{ formatDuration(vpsStatus.api_uptime_seconds) }}
                    </p>
                  </div>

                  <!-- PostgreSQL -->
                  <div class="adm-subcard">
                    <div class="adm-msg-top" style="margin-bottom:0.5rem">
                      <span class="adm-stat-label">Database</span>
                      <span class="adm-pill" :class="vpsStatus.database.status === 'ok' ? 'adm-pill-emerald' : 'adm-pill-amber'">
                        {{ vpsStatus.database.status === 'ok' ? 'Terhubung' : 'Error' }}
                      </span>
                    </div>
                    <p class="adm-vps-big" style="font-size:1.35rem">{{ vpsStatus.database.version }}</p>
                    <p class="adm-muted text-xs" style="margin-top:0.5rem">
                      DB idebox: {{ formatBytes(vpsStatus.database.idebox_db_bytes) }}
                    </p>
                    <p class="adm-muted text-xs">
                      DB umami: {{ formatBytes(vpsStatus.database.umami_db_bytes) }}
                    </p>
                    <p class="adm-muted text-xs">
                      Koneksi aktif: {{ vpsStatus.database.active_connections }}
                    </p>
                  </div>
                </div>
              </template>
            </section>

            <!-- Live Probes -->
            <section v-if="vpsStatus" class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Endpoint &amp; Health Check Service</h2>
                  <p class="adm-section-sub">
                    Pemeriksaan langsung koneksi internal container (`umami-net`) &amp; endpoint HTTPS publik.
                  </p>
                </div>
              </div>
              <div class="adm-pg-users-grid">
                <div v-for="probe in vpsStatus.probes" :key="probe.name" class="adm-subcard">
                  <div class="adm-msg-top">
                    <div>
                      <h3 class="adm-item-title">{{ probe.name }}</h3>
                      <p class="adm-muted text-xs">{{ probe.target }} • {{ probe.latency_ms }} ms</p>
                    </div>
                    <span class="adm-pill" :class="probe.healthy ? 'adm-pill-emerald' : 'adm-pill-amber'">
                      {{ probe.healthy ? probe.detail : probe.detail }}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <!-- Podman Containers & Systemd Services (from read-only host snapshot) -->
            <section v-if="vpsStatus" class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Container Podman &amp; Systemd Service (Host)</h2>
                  <p class="adm-section-sub">
                    Data read-only dari snapshot host
                    <template v-if="vpsStatus.snapshot_generated_at">
                      (diperbarui: {{ formatDate(vpsStatus.snapshot_generated_at) }})
                    </template>
                    .
                  </p>
                </div>
              </div>

              <div v-if="!vpsStatus.snapshot_available" class="adm-empty">
                Snapshot host belum tersedia di container (`VPS_SNAPSHOT_PATH`).
              </div>

              <template v-else>
                <div v-if="vpsStatus.systemd_services.length > 0" class="mb-5">
                  <p class="form-label" style="margin-bottom:0.5rem">Systemd Services:</p>
                  <div class="adm-pg-chip-list">
                    <span
                      v-for="svc in vpsStatus.systemd_services"
                      :key="svc.name"
                      class="adm-pill"
                      :class="svc.status === 'active' ? 'adm-pill-emerald' : 'adm-pill-amber'"
                    >
                      {{ svc.name }}: {{ svc.status }}
                    </span>
                  </div>
                </div>

                <div class="adm-pg-users-grid">
                  <article v-for="ct in vpsStatus.containers" :key="ct.name" class="adm-subcard">
                    <div class="adm-msg-top">
                      <div style="min-width:0;flex:1">
                        <div class="adm-msg-title-row">
                          <h3 class="adm-item-title">{{ ct.name }}</h3>
                          <span
                            class="adm-pill"
                            :class="ct.status.toLowerCase().startsWith('up') ? 'adm-pill-emerald' : 'adm-pill-amber'"
                          >
                            {{ ct.status }}
                          </span>
                        </div>
                        <p class="adm-muted text-xs adm-truncate">{{ ct.image }}</p>
                      </div>
                    </div>
                    <div class="adm-meta-row" style="margin-top:0.55rem">
                      <span>CPU: {{ ct.cpu_percent || '-' }}</span>
                      <span>• RAM: {{ ct.mem_usage || '-' }} ({{ ct.mem_percent || '-' }})</span>
                      <span v-if="ct.net_io">• Net: {{ ct.net_io }}</span>
                    </div>
                  </article>
                </div>
              </template>
            </section>
</div>
</template>

<script setup>
import { useAdminVps } from '../../../composables/admin/useAdminVps';
import { formatBytes, formatDate, formatDuration } from '../../../composables/admin/adminFormat';

const { vpsStatus, vpsLoading, vpsError, vpsBarClass, fetchVpsStatus } = useAdminVps();
</script>
