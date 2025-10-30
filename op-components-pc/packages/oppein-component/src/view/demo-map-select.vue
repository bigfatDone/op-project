<template>
  <div>
    <el-button type="primary" @click="openMap">地图</el-button>
  </div>
</template>
<script>
export default {
  data() {
    return {}
  },
  methods: {
    openMap() {
      this.$mapSelect({
        lnglat: [113.376011, 23.137141]
      }).then((res) => {
        console.log(res)
      })
    }
  }
}
</script>
<style></style>
