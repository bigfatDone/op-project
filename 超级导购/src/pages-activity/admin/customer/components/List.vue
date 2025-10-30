<template>
  <div class="list">
    <div class="data-list">
      <slot></slot>
    </div>
    <u-loadmore :status="loading" loading-text="努力加载中" loadmore-text="轻轻上拉" nomore-text="我是有底线的" bgColor="transparent" />
  </div>
</template>

<script>
export default {
  name: 'List',
  props: {
    loading: {
      type: String,
      default: 'loading'
    }
  },
  data() {
    return {}
  }
}
</script>

<style scoped>
.data-list {
  width: 100%;
}
.list {
  padding-bottom: 40rpx;
}
</style>
