<template>
  <div class="chart-container">
    <template v-for="chart of chartDoms">
      <div
        :key="chart.el"
        class="chart-card"
        :style="gripSpanStyle(chart.span)"
      >
        <div class="title" v-if="chart.title">
          {{ chart.title }}<Tooltips :content="chart.tooltips || ''"></Tooltips>
        </div>
        <div :id="chart.el" class="content"></div>
      </div>
    </template>
  </div>
</template>
<script>
import { defineComponent } from "vue-demi";
import Tooltips from "@/components/common/Tooltips/index.vue";
/**
 * chartDoms的没一项都应该包含一下属性
 *  {
 *     title: "单量统计",
 *     el: BASE_BAR_DOM,
 *     tooltips: "各事业部发起单量和完结单量柱状图。数据也可见上表。",
 *     span: 2
 *   }
 *
 *  其中el的值在/dashboard/composables/chartEl.js中维护
 */
export default defineComponent({
  components: {
    Tooltips
  },
  props: {
    chartDoms: {
      type: Array,
      default: () => []
    }
  },
  setup(props) {
    function gripSpanStyle(span) {
      return `-ms-grid-column-span: span ${span} / span ${span};grid-column: span ${span} / span ${span};`;
    }

    return {
      gripSpanStyle
    };
  }
});
</script>
<style lang="postcss" scoped>
.title {
  font-size: 14px;
  font-weight: 700;
  border-left: 3px solid var(--primary-color);
  padding-left: 8px;
  padding-bottom: 8px;
}
.chart-container {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  grid-gap: 1rem;
  gap: 1rem;
  .chart-card {
    box-shadow: 1px 1px 6px 1px #ccc;
    padding: 1em;
    .content {
      width: 100%;
      height: 360px;
    }
  }
}
</style>
