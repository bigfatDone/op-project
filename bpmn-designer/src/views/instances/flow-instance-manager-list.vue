<template>
  <div>
    <flow-instances :rolePlatformType="systemCode" :tenantId="systemCode"></flow-instances>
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
