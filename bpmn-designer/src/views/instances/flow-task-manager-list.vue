<template>
  <div class="flow-tasks-page">
    <flow-tasks :rolePlatformType="systemCode" :tenantId="systemCode"/>
  </div>
</template>
<script>
export default {
  data() {
    return {
      systemCode: "ASSP",
    }
  },
  created() {
    if(this.$route.query.systemCode) {
      this.systemCode = this.$route.query.systemCode
    }
  }
}
</script>
<style scoped>
::v-deep .flow-action {
  width: 100% !important;
}
</style>
