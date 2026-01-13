<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="header-brand">
        <div class="brand-icon">J</div>
        <h1 class="brand-title">JSON Lens</h1>
      </div>
      <div class="header-actions">
        <button class="action-button" @click="formatJSON">格式化</button>
        <button class="action-button" @click="compressJSON">压缩</button>
        <button class="action-button action-button--ghost" @click="loadDemo">加载示例</button>
      </div>
    </header>

    <div ref="layoutRef" class="app-body">
      <section class="pane pane-input" :style="{ width: leftWidthPercent }">
        <div class="pane-header">Input</div>
        <textarea
          v-model="rawInput"
          class="input-area"
          placeholder="在此粘贴 JSON 或 JS 对象..."
          @input="handleInput"
        ></textarea>
        <div v-if="error" class="error-banner">
          <span class="error-dot"></span>
          {{ error }}
        </div>
      </section>

      <div class="resize-handle" :class="{ active: isResizing }" @mousedown="startResize"></div>

      <section class="pane pane-output" :style="{ width: rightWidthPercent }">
        <div class="mode-tabs">
          <button
            v-for="mode in modes"
            :key="mode.id"
            class="mode-tab"
            :class="{ 'is-active': currentMode === mode.id }"
            @click="currentMode = mode.id"
          >
            {{ mode.label }}
          </button>
        </div>

        <div class="view-container">
          <transition name="fade">
            <div v-if="currentMode === 'source'" key="source" class="view-panel">
              <div v-if="parsedData" class="source-view hljs">
                <div v-for="(line, index) in highlightedLines" :key="index" class="source-line">
                  <span class="line-number">{{ index + 1 }}</span>
                  <span
                    class="line-content"
                    v-html="line ? DOMPurify.sanitize(line) : '&nbsp;'"
                  ></span>
                </div>
              </div>
            </div>
          </transition>

          <transition name="fade">
            <div v-if="currentMode === 'tree'" key="tree" class="tree-view">
              <json-node v-if="parsedData" :data="parsedData"></json-node>
            </div>
          </transition>

          <transition name="fade">
            <div v-show="currentMode === 'graph'" key="graph" class="graph-view">
              <div ref="chartContainer" class="graph-canvas"></div>
            </div>
          </transition>

          <div v-if="!parsedData && !error" class="empty-state">
            <div class="empty-icon">
              <svg class="empty-icon-svg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.5"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                ></path>
              </svg>
            </div>
            <p class="empty-text">请输入 JSON 数据以开始查看</p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import hljs from "highlight.js/lib/core";
import json from "highlight.js/lib/languages/json";
import DOMPurify from "dompurify";
import JsonNode from "./components/JsonNode.vue";
import { useDebounce } from "./composables/useDebounce.js";
import { useLayoutResize } from "./composables/useLayoutResize.js";
import { useChart } from "./composables/useChart.js";
import { INPUT_DEBOUNCE_MS } from "./constants.js";

hljs.registerLanguage("json", json);

const rawInput = ref("");
const parsedData = ref(null);
const error = ref("");
const currentMode = ref("source");
const chartContainer = ref(null);
const layoutRef = ref(null);

const modes = [
  { id: "source", label: "对象源码 (Source)" },
  { id: "tree", label: "交互树形 (Tree)" },
  { id: "graph", label: "节点图谱 (Graph)" },
];

const { leftWidthPercent, rightWidthPercent, isResizing, startResize } = useLayoutResize(layoutRef);
const { updateChart, resizeChart } = useChart(chartContainer, parsedData);

const parseAsJSON = (content) => {
  try {
    return { data: JSON.parse(content), error: null };
  } catch (e) {
    return { data: null, error: e };
  }
};

const parseAsJSObject = (content) => {
  try {
    const fn = new Function(`return (${content})`);
    return { data: fn(), error: null };
  } catch (e) {
    return { data: null, error: e };
  }
};

const formatErrorLocation = (message, source) => {
  const match = message.match(/position (\d+)/);
  if (!match) return message;
  const position = Number(match[1]);
  const snippet = source.slice(0, position);
  const lines = snippet.split("\n");
  const lineNumber = lines.length;
  const columnNumber = lines[lines.length - 1].length + 1;
  return `${message} (行 ${lineNumber}, 列 ${columnNumber})`;
};

const parseInput = (content) => {
  if (!content?.trim()) {
    parsedData.value = null;
    error.value = "";
    return;
  }

  const jsonResult = parseAsJSON(content);
  if (jsonResult.data !== null) {
    parsedData.value = jsonResult.data;
    error.value = "";
    return;
  }

  const jsResult = parseAsJSObject(content);
  if (jsResult.data !== null) {
    parsedData.value = jsResult.data;
    error.value = "";
    return;
  }

  parsedData.value = null;
  error.value = `解析失败：${formatErrorLocation(jsonResult.error.message, content)}`;
};

const debouncedParse = useDebounce(parseInput, INPUT_DEBOUNCE_MS);

const handleInput = () => {
  debouncedParse(rawInput.value);
};

const formatJSON = () => {
  if (!parsedData.value) return;
  rawInput.value = JSON.stringify(parsedData.value, null, 4);
};

const compressJSON = () => {
  if (!parsedData.value) return;
  rawInput.value = JSON.stringify(parsedData.value);
};

const loadDemo = () => {
  const demo = {
    project: "Super JSON Viewer",
    version: 1.0,
    features: ["Source View", "Tree View", "Graph View"],
    config: {
      theme: "dark",
      editable: true,
      limits: { maxSize: "5MB", timeout: 5000 },
    },
    users: [
      { id: 1, name: "Alice", role: "admin" },
      { id: 2, name: "Bob", role: "editor" },
    ],
  };
  rawInput.value = JSON.stringify(demo, null, 4);
  parseInput(rawInput.value);
};

const formattedSource = computed(() =>
  parsedData.value ? JSON.stringify(parsedData.value, null, 4) : ""
);

const highlightedLines = computed(() => {
  if (!formattedSource.value) return [];
  const highlighted = hljs.highlight(formattedSource.value, {
    language: "json",
  }).value;
  return highlighted.split("\n");
});

watch([parsedData, currentMode], async () => {
  if (currentMode.value !== "graph") return;
  if (!parsedData.value) return;
  await nextTick();
  updateChart();
  resizeChart();
});

onMounted(() => {
  loadDemo();
});
</script>
