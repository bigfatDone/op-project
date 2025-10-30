<template>
  <el-dialog
    title="图表预览"
    :visible.sync="dialogVisible"
    width="80%"
    show-close
    @close="handleClose"
  >
    <div class="container">
      <div id="open_charts_title"></div>
      <div id="open_charts" class="content"></div>
    </div>
  </el-dialog>
</template>

<script>
import { defineComponent, ref, onMounted } from "vue-demi";
import * as echarts from "echarts";
export default defineComponent({
  props: {
    option: {
      type: Object,
      default: () => {}
    },
    chartInst: {
      type: [Object, null],
      default: null
    }
  },
  setup(props, { emit }) {
    const dialogVisible = ref(true);
    const inst = ref(null);

    function getChartTitleDom() {
      if (props.chartInst) {
        return props.chartInst._dom.previousElementSibling;
      } else {
        null;
      }
    }

    onMounted(() => {
      setTimeout(() => {
        // 获取图形标题dom元素，直接插入到open_charts_title中
        const titleDom = getChartTitleDom();
        if (titleDom) {
          const copiedElement = titleDom.cloneNode(true);
          // 如果copidElement有子节点
          if (copiedElement && copiedElement.children.length === 1) {
            copiedElement.removeChild(copiedElement.lastChild);
          }

          const titleContainer = document.getElementById("open_charts_title");
          titleContainer.appendChild(copiedElement);
        }

        // 初始化echart图形
        inst.value = echarts.init(document.getElementById("open_charts"));
        inst.value.setOption(props.option, true);
      }, 50);
    });

    const handleClose = done => {
      dialogVisible.value = false;
      emit("close");
    };
    return {
      dialogVisible,
      handleClose
    };
  }
});
</script>
<style lang="postcss">
.container {
  width: 100%;
  .content {
    width: 96%;
    min-height: 400px;
    max-height: 600px;
  }
}
</style>
