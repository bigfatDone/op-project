<template>
  <div v-if="modelValue" class="fixed top-0 left-0 right-0 bottom-0 w-full h-screen z-50 overflow-hidden bg-gray-700 bg-opacity-50 flex items-center justify-center">
    <span class="h-10 w-10">
      <span class="round-out animate-ping absolute inline-flex h-7 w-7 rounded-full opacity-75"></span>
      <span class="round-in relative inline-flex rounded-full h-7 w-7"></span>
    </span>
    <h2 class="title ml-3 h-10 text-center text-xl animate-pulse">授权登录中...</h2>
  </div>
</template>

<script>
export default {
  name: "Loading",
  props: {
    modelValue: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:modelValue'],
}
</script>

<style scoped>
.round-out {
  background-color: var(--el-color-primary-light-3);
}
.round-in {
  background-color: var(--el-color-primary);
}
.title{
  color: var(--el-color-primary);
  font-weight: 500;
}

@-webkit-keyframes spinner {
  0% {
    -webkit-transform: rotate(0deg);
  }
  100% {
    -webkit-transform: rotate(360deg);
  }
}

@keyframes spinner {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

</style>
