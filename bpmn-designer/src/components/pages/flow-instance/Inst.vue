<template>
  <div class="instance-page">
    <form-content :instId="instId" :readOnly="true"></form-content>
    <flow-record :instId="instId"></flow-record>
    <flow-diagram :instId="instId"></flow-diagram>
  </div>
</template>
<script>
export default {
  data() {
    return {
      instId: '',
    };
  },
  async created() {
    this.instId = this.$route.query.instId;
  },
};
</script>

<style lang="scss" scoped>
.instance-page{
  height: 100%;
  overflow-y: auto;
}
</style>
