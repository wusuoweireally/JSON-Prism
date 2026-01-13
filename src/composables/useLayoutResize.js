import { ref, computed, onMounted, onUnmounted } from "vue";
import {
  LEFT_PANEL_DEFAULT_PERCENT,
  LEFT_PANEL_MIN_PERCENT,
  LEFT_PANEL_MAX_PERCENT,
} from "../constants.js";

export function useLayoutResize(layoutRef) {
  const leftWidth = ref(LEFT_PANEL_DEFAULT_PERCENT);
  const isResizing = ref(false);

  let resizeStartX = 0;
  let resizeStartWidth = 0;

  const clampWidth = (value) =>
    Math.min(LEFT_PANEL_MAX_PERCENT, Math.max(LEFT_PANEL_MIN_PERCENT, value));

  const startResize = (event) => {
    isResizing.value = true;
    resizeStartX = event.clientX;
    resizeStartWidth = leftWidth.value;
    document.body.style.cursor = "col-resize";
  };

  const stopResize = () => {
    if (!isResizing.value) return;
    isResizing.value = false;
    document.body.style.cursor = "";
  };

  const handleResize = (event) => {
    if (!isResizing.value || !layoutRef.value) return;
    const containerWidth = layoutRef.value.clientWidth;
    if (!containerWidth) return;
    const delta = ((event.clientX - resizeStartX) / containerWidth) * 100;
    leftWidth.value = clampWidth(resizeStartWidth + delta);
  };

  onMounted(() => {
    window.addEventListener("mousemove", handleResize);
    window.addEventListener("mouseup", stopResize);
  });

  onUnmounted(() => {
    window.removeEventListener("mousemove", handleResize);
    window.removeEventListener("mouseup", stopResize);
  });

  const leftWidthPercent = computed(() => `${leftWidth.value}%`);
  const rightWidthPercent = computed(() => `${100 - leftWidth.value}%`);

  return {
    leftWidth,
    isResizing,
    leftWidthPercent,
    rightWidthPercent,
    startResize,
  };
}
