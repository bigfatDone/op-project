<template>
  <div class="user-info" v-if="loadEnd">{{ user || uid || '无' }}</div>
</template>
<script>
export default {
  props: {
    uid: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      loadEnd: false,
      user: null
    }
  },
  watch: {
    uid: {
      handler() {
        this.loadEnd = false
        this.getUser()
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    async getUser() {
      if (this.loadEnd || !this.uid) {
        return
      }
      const { status, data } = await this.$http('user/selectAccountById', {
        accountId: this.uid
      })
      this.loadEnd = true
      if (!status) {
        this.user = null
      } else {
        this.user = data.name
      }
    }
  }
}
</script>
<style scoped>
.user-info {
  display: inline-block;
  color: #333;
}
</style>
