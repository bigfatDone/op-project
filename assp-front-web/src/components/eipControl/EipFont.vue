<template>
  <div>
    <op-image-preview :id="`${Math.random()}imgId`">
      <slot></slot>
    </op-image-preview>
  </div>
</template>
<script>
import { OpImagePreview } from "@oppein/oppein-component";
export default {
  name: "eip-font",
  components: {
    OpImagePreview
  },
  data() {
    return {};
  },
  created() {}
};
</script>
<style lang="scss" scoped>
div[aria-invalid="true"] ::v-deep .el-input__inner,
div[aria-invalid="true"] ::v-deep .el-input__inner:focus {
  border-color: #f56c6c;
}
</style>
