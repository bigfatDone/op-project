<template>
  <view class="content-left-bg">
    <view
      class="sidebar__item1 op-relative"
      :class="{
        active: lv1ActiveInner === index
      }"
      v-for="(item, index) in list"
      :key="item.id"
    >
      <view
        class="sidebar__item1-text op-flex-x-center"
        :style="{ fontSize: calculateFontSize(item.name) }"
        @click="lv1ItemClick(item, index)"
      >
        {{ item.name }}
        <view class="arrow op-flex">
          <u-icon v-if="lv1ActiveInner === index" name="arrow-up-fill" size="12" color="#000"></u-icon>
          <u-icon v-if="lv1ActiveInner !== index" name="arrow-down-fill" size="12" color="#000"></u-icon>
        </view>
        <view class="active-left-line" v-if="lv1ActiveInner === index"></view>
      </view>

      <view class="mt-[0.12rem]" v-show="item.show">
        <view
          class="sidebar__item2 op-nowrap"
          :style="{ fontSize: calculateFontSize(cItem.name) }"
          v-for="(cItem, cIndex) in item.children"
          :class="{ active: lv1ActiveInner === index && lv2ActiveInner === cIndex }"
          :key="cItem.id"
          @click="lv2ItemClick(cItem, cIndex, index)"
        >
          {{ cItem.name }}
        </view>
      </view>

      <div v-if="chargingFnDisabled && item.expandInfoData.businessType === 'cloud-stroll'" class="vip-tag"></div>
    </view>
    <!-- <view v-if="lv1ActiveInner === list.length - 1" class="content-left-item radius-right-top"></view> -->
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
export default {
  props: {
    list: {
      type: Array,
      default: () => []
    },
    lv1Active: {
      type: Number,
      default: 0
    },
    lv2Active: {
      type: Number,
      default: 0
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      lv1ActiveInner: 0,
      lv2ActiveInner: 0
    }
  },
  computed: {
    ...mapGetters(['chargingFnDisabled'])
  },
  watch: {
    list: function () {
      this.lv1ItemClick(this.list[this.lv1Active], this.lv1Active)
    },
    lv1Active: function () {
      this.lv1ItemClick(this.list[this.lv1Active], this.lv1Active)
    }
  },
  mounted() {
    // this.lv1ActiveInner = this.lv1Active
    // this.lv2ActiveInner = this.lv2Active
  },
  methods: {
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '28rpx'
      if (str && str.length > 5) {
        fontSize = '26rpx'
      }
      if (str && str.length > 6) {
        fontSize = '24rpx'
      }
      return fontSize
    },
    lv1ItemClick(item, index) {
      if (this.disabled) {
        return
      }
      this.lv1ActiveInner = index
      this.list.forEach((menuItem) => {
        menuItem.show = false
      })
      this.$set(item, 'show', !item.show)
      if (item.children.length) {
        this.lv2ItemClick(item.children[0], 0, index)
      } else {
        this.$emit('change', {
          item,
          lv1Index: this.lv1ActiveInner
        })
      }
    },
    lv2ItemClick(item, index, lv1Index) {
      if (this.disabled) {
        return
      }
      this.lv1ActiveInner = lv1Index
      this.lv2ActiveInner = index
      this.$emit('change', {
        item,
        lv1Index: this.lv1ActiveInner,
        lv2Index: this.lv2ActiveInner
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.content-left-bg {
  border-top-right-radius: 24rpx;
  background-color: #f2f2f2;
  overflow: hidden;
  .sidebar__item1 {
    font-size: 28rpx;
    font-weight: 400;
    color: #333;
    text-align: center;
    &-text {
      height: 100rpx;
      line-height: 100rpx;
      .arrow {
        margin-left: 10rpx;
      }
    }
    &.active {
      font-weight: 600;
      background-color: #f8f8f8;
    }
    .sidebar__item2 {
      height: 80rpx;
      line-height: 80rpx;
      font-size: 24rpx;
      font-weight: 400;
      &.active {
        color: #4378ff;
        font-weight: 600;
        background: #ebf1ff;
      }
    }
  }
  .content-left-item {
    font-size: 28rpx;
    font-weight: 400;
    color: #666;
    height: 100rpx;
    line-height: 100rpx;
    text-align: center;
    background-color: #f1f3f5;
    &.radius-right-top {
      border-top-right-radius: 16rpx;
    }
    &.radius-right-bottom {
      border-bottom-right-radius: 16rpx;
    }
    &.active {
      background-color: #fff;
      color: #4378ff;
      font-weight: 600;
      position: relative;
      // .active-left-line {
      //   width: 8rpx;
      //   background-color: #4378ff;
      //   position: absolute;
      //   top: 0;
      //   bottom: 0;
      //   left: 0;
      // }
    }
  }
}
</style>
