<template>
  <!-- 浮动图标：案例列表的客户喜欢 -->
  <div class="float-icons">
    <div class="xihuanliebiao icon-panel op-flex-column op-flex-xy-center" @click="$jumpTo('customer-favorite')">
      <u-icon name="order" color="#FFFFFF" size="20"></u-icon>
      <div class="op-nowrap small-name">喜欢列表</div>
      <div class="bager" v-if="favoriteJustAdded.length">{{ favoriteJustAdded.length > 99 ? '99+' : favoriteJustAdded.length }}</div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  data() {
    return {
      show: false
    }
  },
  computed: {
    ...mapGetters(['favoriteJustAdded'])
  },
  methods: {
    addFavorite() {
      this.$store.commit('addFavorite', this.addFavoriteParams)
    }
  }
}
</script>
<style lang="scss" scoped>
.float-icons {
  position: fixed;
  right: $uni-spacing-row-lg;
  bottom: 150rpx;
}
.icon-panel {
  position: absolute;
  width: 100rpx;
  height: 100rpx;
  right: 0;
  bottom: 0;
  border-radius: 100%;
  background-color: #4378ff;
  color: #ffffff;
  font-size: 20rpx;
  line-height: 22rpx;
  transition: all 0.2s;
}
.small-icon {
  font-size: 36rpx;
  line-height: 36rpx;
  margin-bottom: 5rpx;
}
.small-name {
  transform: scale(0.8);
}
.bager {
  height: 24rpx;
  line-height: 24rpx;
  background-color: red;
  position: absolute;
  right: 0;
  top: 0;
  border-radius: 12rpx;
  font-size: 20rpx;
  padding: 4rpx 8rpx;
}
</style>
