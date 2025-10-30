<template>
  <div class="errPage-container">
    <el-button icon="el-icon-arrow-left" class="bg-oppein border-0 text-white" @click="back"> 返回 </el-button>
  </div>
</template>

<script>
export default {
  name: 'Page401',
  data() {
    return {}
  },
  methods: {
    back() {
      if (this.$route.query.noGoBack) {
        this.$router.push({ path: '/home' })
      } else {
        this.$router.go(-1)
      }
    },
  },
}
</script>
