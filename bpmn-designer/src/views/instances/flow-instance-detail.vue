<template>
  <div class="instance-flow" :style="{ paddingBottom: needBack ? '48px' : '0' }">
    <form-content :instId="instId" :readOnly="true" :type="platform"></form-content>
    <flow-record :instId="instId"></flow-record>
    <flow-diagram :instId="instId"></flow-diagram>
    <div class="instance-flow__footer" v-if="needBack">
      <el-button plain @click="customBack">返回</el-button>
    </div>
  </div>
</template>

<script>
import Mixin from '../mixin';
import WXAuth from "@/views/mixins/WXAuth";

export default {
  name: 'flow-instance-detail',
  mixins: [Mixin, WXAuth],
  data() {
    return {
      instId: '',
      needBack: false,
    };
  },
  async created() {
    this.instId = this.$route.query.instId;
    if (this.$route.query.needBack == 1) {
      this.needBack = true;
    }
  },
};
</script>

<style lang="scss" scoped>
.instance-flow {
  height: 100vh;
  overflow-y: auto;
  overflow-x: hidden;
  box-sizing: border-box;
  ::v-deep {
    // 表单内边距
    .form-content__container {
      padding: 0 5px;
    }
    .flow-diagram__container {
      width: 100vw !important;
      height: auto !important;
      img {
        width: 100%;
        height: auto;
      }
    }
  }
  &__footer {
    height: 48px;
    z-index: 99;
    border-top: solid 1px #f5f5f5;
    background-color: #ffffff;
    width: 100vw;
    display: flex;
    justify-content: center;
    align-items: center;
    bottom: 0;
    left: 0;
    position: fixed;
  }
}
</style>
