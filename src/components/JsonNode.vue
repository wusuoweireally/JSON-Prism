<template>
  <div class="json-node">
    <div v-if="isPrimitive(data)" class="json-leaf">
      <span v-if="name" class="key">{{ name }}:</span>
      <span :class="getTypeClass(data)">{{ formatValue(data) }}</span>
      <span class="type-label">{{ getTypeLabel(data) }}</span>
    </div>
    <div v-else>
      <div class="json-branch" @click="toggle">
        <button
          class="toggle-btn"
          :class="{ collapsed: !isOpen }"
          type="button"
          :aria-label="isOpen ? '折叠节点' : '展开节点'"
          :aria-expanded="isOpen"
        >
          <svg
            class="toggle-icon"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              d="M6 8l4 4 4-4"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.8"
            />
          </svg>
        </button>
        <span v-if="name" class="key">{{ name }}:</span>
        <span class="type-meta">{{ getLabel(data) }}</span>
      </div>
      <div v-if="isOpen" class="json-tree-item">
        <json-node
          v-for="(value, key) in data"
          :key="key"
          :name="String(key)"
          :data="value"
        ></json-node>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

defineProps({
  data: {
    type: [Object, Array, String, Number, Boolean],
    default: null,
  },
  name: {
    type: String,
    default: "",
  },
});

const isOpen = ref(true);

const isPrimitive = (value) =>
  value === null || (typeof value !== "object" && typeof value !== "function");

const getTypeClass = (value) => {
  if (value === null) return "null";
  return typeof value;
};

const getTypeLabel = (value) => {
  if (value === null) return "Null";
  if (Array.isArray(value)) return "Array";
  return typeof value === "object" ? "Object" : `${value.constructor?.name ?? typeof value}`;
};

const formatValue = (value) => {
  if (typeof value === "string") return `"${value}"`;
  return String(value);
};

const getLabel = (value) => {
  if (Array.isArray(value)) return `Array(${value.length})`;
  return `Object {${Object.keys(value).length}}`;
};

const toggle = () => {
  isOpen.value = !isOpen.value;
};
</script>
