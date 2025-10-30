<template>
  <el-dialog title="提示" :visible.sync="isShow" width="30%">
    <vuePdfJs class="pdf" ref="vuePdf" :src="data"></vuePdfJs>
  </el-dialog>
</template>

<script>
import { defineComponent } from "vue-demi";
import vuePdfJs from "vue-pdf";

export default defineComponent({
  name: "previewPdf",
  components: {
    vuePdfJs
  },
  props: {
    isShow: {
      type: Boolean,
      default: false
    },
    data: {
      type: Object,
      default: () => {}
    }
  },
  setup(props) {}
});
</script>

<style scoped></style>
