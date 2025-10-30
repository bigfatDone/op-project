<template>
  <div class="form-card">
    <div class="title font-semibold">{{ title }}</div>
    <el-divider></el-divider>
    <div>
      <slot></slot>
    </div>
  </div>
</template>
<script>
export default {
  props: ['title'],
}
</script>
<style lang="postcss" scoped>
.form-card {
  .title::before {
    @apply bg-oppein inline-block align-middle w-1 h-4 mr-1;
    content: '';
  }
}
</style>
<style lang="postcss">
.el-divider--horizontal {
  margin: 10px 0;
}
</style>
