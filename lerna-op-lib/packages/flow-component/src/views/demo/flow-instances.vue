<template>
  <div>
    <flow-instances
      hidden-assignee
      hidden-comment
      :is-router-detail="false"
      @handle-error="onError"
      @handle-success="onSuccess"
      @handle-router="navigateTo"
    ></flow-instances>
  </div>
</template>

<script>
export default {
  name: 'flow-instances-page',
  methods: {
    onError(m) {
      console.log(m)
      this.$message.error(m)
    },
    onSuccess(message) {
      this.$message.success(message)
    },
    navigateTo(query) {
      this.$router.push({ name: 'instanceDetail', query })
    },
  },
}
</script>

<style scoped></style>
