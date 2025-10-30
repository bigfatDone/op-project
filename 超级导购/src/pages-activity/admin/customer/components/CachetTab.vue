<template>
  <div class="visitor-filter">
    <div
      v-for="(item, index) in tabList"
      :key="index"
      :class="{ active: curVisitorFilter === index }"
      @click="clickVisitorFilter(item, index)"
    >
      {{ item.name }}({{ statistics[item.field] || 0 }})
    </div>
  </div>
</template>

<script>
export default {
  name: 'CachetTab',
  data() {
    return {
      curVisitorFilter: 0
    }
  },
  props: {
    statistics: {
      type: Object,
      default: () => {}
    },
    tabList: {
      type: Array,
      default: () => []
    },
    currentTab: {
      type: String | Number,
      default: 0
    }
  },
  watch: {
    currentTab(index) {
      if (index !== this.curVisitorFilter) {
        this.curVisitorFilter = index
      }
    }
  },
  methods: {
    clickVisitorFilter(item, index) {
      this.curVisitorFilter = index
      this.$emit('onClick', item, index)
    }
  }
}
</script>

<style scoped lang="scss">
.visitor-filter {
  display: flex;
  margin-bottom: 16rpx;
  padding: 0 30rpx;

  > div {
    flex: 1;
    color: #919191;
    background: #e6e7e8;
    height: 66rpx;
    line-height: 66rpx;
    text-align: center;
    font-size: 26rpx;
    border-radius: 12rpx;
    margin-right: 24rpx;
  }

  > div.active {
    border-radius: 12rpx;
    background: #f49712;
    color: #ffffff;
  }

  > div:last-child {
    margin-right: 0;
  }
}
</style>
