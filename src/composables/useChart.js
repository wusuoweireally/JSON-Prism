import { ref, onMounted, onUnmounted } from "vue";
import * as echarts from "echarts";
import {
  CHART_COLLAPSE_THRESHOLD,
  CHART_ANIMATION_DURATION,
  CHART_ANIMATION_DURATION_UPDATE,
  CHART_SYMBOL_SIZE,
  CHART_LABEL_FONT_SIZE,
  COLORS,
} from "../constants.js";

export function useChart(chartContainerRef, parsedData) {
  const chartInstance = ref(null);

  const buildGraphNode = (key, value) => {
    const node = { name: key };
    if (value && typeof value === "object") {
      const entries = Array.isArray(value)
        ? value.map((item, index) => [index, item])
        : Object.entries(value);
      node.children = entries.map(([childKey, childValue]) =>
        buildGraphNode(String(childKey), childValue)
      );
      if (node.children.length > CHART_COLLAPSE_THRESHOLD) node.collapsed = true;
    } else {
      node.name = `${key}: ${String(value)}`;
    }
    return node;
  };

  const getChartOption = () => ({
    backgroundColor: "transparent",
    tooltip: { trigger: "item", triggerOn: "mousemove" },
    series: [
      {
        type: "tree",
        data: [buildGraphNode("Root", parsedData.value)],
        top: "6%",
        left: "10%",
        bottom: "6%",
        right: "20%",
        orient: "LR",
        roam: true,
        symbolSize: CHART_SYMBOL_SIZE,
        label: {
          position: "left",
          verticalAlign: "middle",
          align: "right",
          fontSize: CHART_LABEL_FONT_SIZE,
          color: COLORS.CHART_LABEL,
        },
        leaves: {
          label: {
            position: "right",
            verticalAlign: "middle",
            align: "left",
          },
        },
        emphasis: { focus: "descendant" },
        expandAndCollapse: true,
        animationDuration: CHART_ANIMATION_DURATION,
        animationDurationUpdate: CHART_ANIMATION_DURATION_UPDATE,
        lineStyle: { color: COLORS.CHART_LINE, width: 1.4 },
        itemStyle: { color: COLORS.CHART_NODE, borderColor: COLORS.CHART_NODE_BORDER },
      },
    ],
  });

  const initChart = () => {
    if (!chartContainerRef.value) return;
    chartInstance.value = echarts.init(chartContainerRef.value);
  };

  const updateChart = () => {
    if (!chartInstance.value || !parsedData.value) return;
    if (!chartContainerRef.value) return;
    if (!chartInstance.value) {
      initChart();
    }
    chartInstance.value.setOption(getChartOption());
  };

  const resizeChart = () => {
    if (chartInstance.value) chartInstance.value.resize();
  };

  const disposeChart = () => {
    if (chartInstance.value) {
      chartInstance.value.dispose();
      chartInstance.value = null;
    }
  };

  onMounted(() => {
    window.addEventListener("resize", resizeChart);
    initChart();
  });

  onUnmounted(() => {
    window.removeEventListener("resize", resizeChart);
    disposeChart();
  });

  return {
    updateChart,
    resizeChart,
  };
}
