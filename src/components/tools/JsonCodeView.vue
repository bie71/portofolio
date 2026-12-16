<template>
  <div class="json-view-wrap" :class="{ compact }">
    <!-- Optional mini status/view bar when valid JSON & showBar is enabled -->
    <div v-if="showBar && content" class="json-view-bar">
      <div class="json-view-bar-left">
        <span v-if="isJsonMode && parsed.valid" class="json-status-pill valid">JSON</span>
        <span v-else-if="isJsonMode && !parsed.empty" class="json-status-pill neutral">RAW</span>
        <span class="json-meta-text">{{ lineCount }} lines • {{ content.length.toLocaleString('id-ID') }} chars</span>
      </div>
      <div v-if="allowTree && isJsonMode && parsed.valid && isComplexRoot" class="json-mini-tabs">
        <button type="button" class="json-mini-tab" :class="{ active: mode === 'code' }" @click="mode = 'code'">JSON</button>
        <button type="button" class="json-mini-tab" :class="{ active: mode === 'tree' }" @click="mode = 'tree'">Tree</button>
      </div>
    </div>

    <!-- Empty state -->
    <div v-if="!content" class="json-empty-placeholder">
      {{ placeholder }}
    </div>

    <!-- Interactive Tree View -->
    <div v-else-if="mode === 'tree' && parsed.valid && isComplexRoot" class="json-tree-body">
      <JsonTreeNode :value="parsed.data" :depth="0" />
    </div>

    <!-- Syntax Highlighted Code View with Line Numbers -->
    <div v-else class="json-code-scroll" tabindex="0">
      <div v-for="(lineHtml, idx) in renderedLines" :key="idx" class="json-line">
        <span class="json-ln" aria-hidden="true">{{ idx + 1 }}</span>
        <span class="json-line-code" v-html="lineHtml || '&nbsp;'"></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import JsonTreeNode from './JsonTreeNode.vue';
import { highlightJson, escapeHtml, tryParseJson, looksLikeJson } from './jsonHighlight';

const props = defineProps({
  modelValue: { type: String, default: '' },
  value: { type: String, default: '' },
  placeholder: { type: String, default: 'Hasil JSON akan muncul di sini...' },
  compact: { type: Boolean, default: false },
  /** 'always' | 'auto' | 'off' */
  highlight: { type: String, default: 'auto' },
  allowTree: { type: Boolean, default: true },
  showBar: { type: Boolean, default: true },
});

const mode = ref('code');

const content = computed(() => props.modelValue || props.value || '');

const parsed = computed(() => tryParseJson(content.value));

const isComplexRoot = computed(
  () => parsed.value.valid && parsed.value.data !== null && typeof parsed.value.data === 'object'
);

const isJsonMode = computed(() => {
  if (props.highlight === 'off') return false;
  if (props.highlight === 'always') return true;
  return looksLikeJson(content.value);
});

const rawLines = computed(() => (content.value ? content.value.split('\n') : []));
const lineCount = computed(() => rawLines.value.length);

const renderedLines = computed(() => {
  if (!content.value) return [];
  if (isJsonMode.value) {
    return rawLines.value.map((line) => highlightJson(line));
  }
  return rawLines.value.map((line) => escapeHtml(line));
});

// Reset to code mode if content becomes non-JSON or empty
watch(isComplexRoot, (ok) => {
  if (!ok && mode.value === 'tree') mode.value = 'code';
});
</script>

<style scoped>
.json-view-wrap {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: clamp(420px, 55vh, 640px);
  max-height: 680px;
  background: var(--json-bg);
  font-family: var(--font-mono);
  overflow: hidden;
}

.json-view-wrap.compact {
  min-height: 220px;
  max-height: 440px;
}

.json-view-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.4rem 0.85rem;
  background: var(--json-gutter-bg);
  border-bottom: 1px solid var(--border-subtle);
  flex-shrink: 0;
}

.json-view-bar-left {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
}

.json-meta-text {
  font-size: 0.72rem;
  color: var(--text-dim);
}

.json-mini-tabs {
  display: inline-flex;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  padding: 2px;
  gap: 2px;
}

.json-mini-tab {
  padding: 0.16rem 0.55rem;
  border-radius: 4px;
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.json-mini-tab.active {
  background: var(--bg-surface-elevated);
  color: var(--accent-cyan);
}

.json-empty-placeholder {
  padding: 1.05rem;
  font-size: 0.88rem;
  color: var(--text-dim);
  line-height: 1.6;
  flex: 1;
}

.json-tree-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 0.85rem 1rem;
}

.json-code-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 0.65rem 0;
  font-size: 0.86rem;
  line-height: 1.62;
  outline: none;
}

.json-line {
  display: flex;
  align-items: flex-start;
  padding: 0 1rem 0 0;
  min-height: 1.62em;
}

.json-line:hover {
  background: var(--json-line-hover);
}

.json-ln {
  flex-shrink: 0;
  min-width: 3.1rem;
  padding: 0 0.75rem 0 0.5rem;
  text-align: right;
  color: var(--json-gutter-text);
  border-right: 1px solid var(--border-subtle);
  margin-right: 0.85rem;
  user-select: none;
  font-size: 0.78rem;
  line-height: 1.78;
}

.json-line-code {
  flex: 1;
  min-width: 0;
  white-space: pre-wrap;
  word-break: break-word;
  color: var(--text-main);
}

@media (max-width: 960px) {
  .json-view-wrap {
    min-height: 260px;
  }
}
</style>
