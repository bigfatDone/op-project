<template>
  <div class="done-content">
    <form-content
      :instId="instId"
      :readOnly="true"
      type="H5"
      class="to-padding"
    ></form-content>
    <!-- <flow-record :instId="instId"></flow-record> -->
    <!-- <flow-diagram :instId="instId"></flow-diagram> -->
    <div class="btn-area">
      <el-button @click="$router.back()">返回</el-button>
    </div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      instId: ""
    };
  },
  async created() {
    this.instId = this.$route.query.instId;
  }
};
</script>
<style lang="scss" scoped>
.done-content {
  ::v-deep .form-content__container {
    box-sizing: border-box;
    padding: 0 1em;
  }
}
.to-padding {
  padding-bottom: 2em;
}
.btn-area {
  text-align: center;
  width: 100%;
  position: sticky;
  bottom: 0;
  padding: 1em 0;
  background-color: #FFF;
}
</style>
