<template>
  <div class="tree-node">
    <div class="tree-row" :class="{ expandable: isComplex }" @click="isComplex && (open = !open)">
      <span v-if="isComplex" class="tree-caret">{{ open ? '▾' : '▸' }}</span>
      <span v-else class="tree-caret-empty"></span>
      <span v-if="keyName !== null" class="tree-key">"{{ keyName }}"<span class="tree-punct">: </span></span>
      <template v-if="isComplex">
        <span class="tree-punct">{{ isArray ? '[' : '{' }}</span>
        <span v-if="!open" class="tree-collapsed"> {{ childCount }} {{ isArray ? 'items' : 'keys' }} {{ isArray ? ']' : '}' }}</span>
      </template>
      <template v-else>
        <span :class="valueClass">{{ formattedPrimitive }}</span>
      </template>
    </div>
    <div v-if="isComplex && open" class="tree-children">
      <JsonTreeNode
        v-for="(val, key) in value"
        :key="key"
        :key-name="isArray ? null : String(key)"
        :value="val"
        :depth="depth + 1"
      />
      <div class="tree-row">
        <span class="tree-caret-empty"></span>
        <span class="tree-punct">{{ isArray ? ']' : '}' }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

defineOptions({ name: 'JsonTreeNode' });

const props = defineProps({
  keyName: { type: String, default: null },
  value: { type: null, required: true },
  depth: { type: Number, default: 0 },
});

const open = ref(props.depth < 2);
const isArray = computed(() => Array.isArray(props.value));
const isComplex = computed(() => props.value !== null && typeof props.value === 'object');
const childCount = computed(() => (isArray.value ? props.value.length : Object.keys(props.value || {}).length));

const valueClass = computed(() => {
  if (props.value === null) return 'tree-null';
  if (typeof props.value === 'string') return 'tree-string';
  if (typeof props.value === 'number') return 'tree-number';
  if (typeof props.value === 'boolean') return 'tree-bool';
  return '';
});

const formattedPrimitive = computed(() => {
  if (props.value === null) return 'null';
  if (typeof props.value === 'string') return JSON.stringify(props.value);
  return String(props.value);
});
</script>

<style scoped>
.tree-node {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  line-height: 1.55;
}
.tree-row {
  display: flex;
  align-items: flex-start;
  gap: 0.25rem;
  padding: 1px 4px;
  border-radius: 4px;
}
.tree-row.expandable {
  cursor: pointer;
}
.tree-row.expandable:hover {
  background: rgba(56, 189, 248, 0.08);
}
.tree-caret {
  width: 14px;
  color: var(--accent-cyan);
  user-select: none;
  flex-shrink: 0;
}
.tree-caret-empty {
  width: 14px;
  flex-shrink: 0;
}
.tree-children {
  padding-left: 1.15rem;
  border-left: 1px dashed var(--border-subtle);
  margin-left: 6px;
}
.tree-key { color: var(--json-key, #38bdf8); font-weight: 500; }
.tree-string { color: var(--json-string, #10b981); word-break: break-word; }
.tree-number { color: var(--json-number, #f59e0b); }
.tree-bool { color: var(--json-bool, #a78bfa); font-weight: 600; }
.tree-null { color: var(--json-null, #94a3b8); font-style: italic; }
.tree-punct { color: var(--json-punct, var(--text-dim)); }
.tree-collapsed { color: var(--text-muted); font-size: 0.78rem; }
</style>
