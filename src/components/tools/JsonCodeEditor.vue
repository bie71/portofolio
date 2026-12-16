<template>
  <div class="json-editor-wrap" :class="{ compact }">
    <div v-if="showBar" class="json-editor-bar">
      <div class="json-editor-bar-left">
        <span v-if="!isJsonMode" class="json-status-pill neutral">TEXT</span>
        <span v-else-if="parsed.empty" class="json-status-pill neutral">JSON</span>
        <span v-else-if="parsed.valid" class="json-status-pill valid">✓ Valid JSON</span>
        <span v-else class="json-status-pill invalid" :title="parsed.error">✕ Invalid JSON</span>
        <span class="json-meta-text">{{ lineCount }} lines</span>
      </div>
      <div class="json-editor-bar-right">
        <button
          v-if="isJsonMode && parsed.valid"
          type="button"
          class="json-quick-btn"
          title="Rapikan JSON (2 spasi)"
          @click="quickFormat"
        >
          Format
        </button>
      </div>
    </div>

    <div class="json-editor-body">
      <div ref="gutterRef" class="json-editor-gutter" aria-hidden="true">
        <div v-for="n in lineCount" :key="n" class="json-editor-ln">{{ n }}</div>
      </div>

      <div class="json-editor-stage">
        <pre
          ref="preRef"
          class="json-editor-highlight"
          aria-hidden="true"
          v-html="highlightedHtml + '\n'"
        ></pre>
        <textarea
          ref="textareaRef"
          :value="modelValue"
          class="json-editor-textarea"
          :placeholder="placeholder"
          spellcheck="false"
          autocomplete="off"
          autocorrect="off"
          autocapitalize="off"
          @input="onInput"
          @scroll="syncScroll"
          @keydown.tab.prevent="onTab"
        ></textarea>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { highlightJson, escapeHtml, tryParseJson, looksLikeJson } from './jsonHighlight';

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  compact: { type: Boolean, default: false },
  /** 'always' | 'auto' | 'off' */
  highlight: { type: String, default: 'always' },
  showBar: { type: Boolean, default: true },
});

const emit = defineEmits(['update:modelValue']);

const textareaRef = ref(null);
const preRef = ref(null);
const gutterRef = ref(null);

const isJsonMode = computed(() => {
  if (props.highlight === 'off') return false;
  if (props.highlight === 'always') return true;
  return looksLikeJson(props.modelValue);
});

const parsed = computed(() => tryParseJson(props.modelValue));

const lineCount = computed(() => {
  if (!props.modelValue) return 1;
  return props.modelValue.split('\n').length;
});

const highlightedHtml = computed(() => {
  if (!props.modelValue) return '';
  return isJsonMode.value ? highlightJson(props.modelValue) : escapeHtml(props.modelValue);
});

const onInput = (e) => {
  emit('update:modelValue', e.target.value);
};

const syncScroll = () => {
  const ta = textareaRef.value;
  if (!ta) return;
  if (preRef.value) {
    preRef.value.scrollTop = ta.scrollTop;
    preRef.value.scrollLeft = ta.scrollLeft;
  }
  if (gutterRef.value) {
    gutterRef.value.scrollTop = ta.scrollTop;
  }
};

const onTab = (e) => {
  const ta = e.target;
  const start = ta.selectionStart;
  const end = ta.selectionEnd;
  const val = props.modelValue || '';
  const next = val.slice(0, start) + '  ' + val.slice(end);
  emit('update:modelValue', next);
  requestAnimationFrame(() => {
    ta.selectionStart = ta.selectionEnd = start + 2;
  });
};

const quickFormat = () => {
  if (!parsed.value.valid) return;
  emit('update:modelValue', JSON.stringify(parsed.value.data, null, 2));
};
</script>

<style scoped>
.json-editor-wrap {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: clamp(420px, 55vh, 640px);
  background: var(--json-bg);
  font-family: var(--font-mono);
  overflow: hidden;
}

.json-editor-wrap.compact {
  height: 250px;
}

.json-editor-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.4rem 0.85rem;
  background: var(--json-gutter-bg);
  border-bottom: 1px solid var(--border-subtle);
  flex-shrink: 0;
}

.json-editor-bar-left,
.json-editor-bar-right {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.json-meta-text {
  font-size: 0.72rem;
  color: var(--text-dim);
}

.json-quick-btn {
  padding: 0.14rem 0.5rem;
  border-radius: 5px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  color: var(--accent-cyan);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.json-quick-btn:hover {
  border-color: var(--border-hover);
}

.json-editor-body {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.json-editor-gutter {
  flex-shrink: 0;
  min-width: 3.1rem;
  padding: 0.85rem 0.65rem 0.85rem 0.45rem;
  background: var(--json-gutter-bg);
  border-right: 1px solid var(--border-subtle);
  text-align: right;
  color: var(--json-gutter-text);
  font-size: 0.78rem;
  line-height: 1.62;
  user-select: none;
  overflow: hidden;
}

.json-editor-ln {
  height: 1.62em;
  /* Match 0.86rem * 1.62 = 1.3932rem */
  font-size: 0.86rem;
  line-height: 1.62;
}

.json-editor-stage {
  position: relative;
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.json-editor-highlight,
.json-editor-textarea {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 0.85rem 1rem;
  font-family: var(--font-mono);
  font-size: 0.86rem;
  line-height: 1.62;
  tab-size: 2;
  white-space: pre;
  overflow: auto;
  border: 0;
  box-sizing: border-box;
}

.json-editor-highlight {
  pointer-events: none;
  overflow: hidden;
  color: var(--text-main);
  background: transparent;
}

.json-editor-textarea {
  width: 100%;
  height: 100%;
  background: transparent;
  color: transparent;
  -webkit-text-fill-color: transparent;
  caret-color: var(--accent-cyan);
  resize: none;
  outline: none;
}

.json-editor-textarea::placeholder {
  color: var(--text-dim);
  -webkit-text-fill-color: var(--text-dim);
  opacity: 0.75;
}

.json-editor-textarea::selection {
  background: rgba(56, 189, 248, 0.28);
  -webkit-text-fill-color: transparent;
}

@media (max-width: 960px) {
  .json-editor-wrap {
    height: 280px;
  }
}
</style>
