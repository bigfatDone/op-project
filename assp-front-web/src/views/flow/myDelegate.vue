<template>
  <div class="done">
    <form-content :instId="instId" :readOnly="true" style="min-height: 65px;">
      <template #headLeft>
        <el-button @click="back">返回</el-button>
      </template>
    </form-content>
    <flow-record :instId="instId"></flow-record>
    <flow-diagram :instId="instId"></flow-diagram>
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
  },
  methods: {
    back() {
      this.$router.go(-1);
    }
  }
};
</script>
<style scope>
.done {
  margin-top: -22px;
}
</style>
