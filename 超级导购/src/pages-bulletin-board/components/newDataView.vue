<template>
  <view class="new-data-view">
    <u-row v-if="showSelect">
      <u-col span="1"></u-col>
      <u-col span="10">
        <view class="new-data-view__tag op-m-t-20 op-flex op-flex-xy-center" @click="showShop = true">
          <span class="op-m-r-10">{{ selectShop && selectShop.shop_name }}</span>
          <span><u-icon name="arrow-down-fill" color="#3c5efe"></u-icon></span>
        </view>
      </u-col>
      <u-col span="1"></u-col>
      <u-picker
        :show="showShop"
        :columns="[columnsShop]"
        keyName="shop_name"
        @confirm="confirmHandler"
        @cancel="showShop = false"
        confirmColor="#3c5efe"
        :immediateChange="true"
      ></u-picker>
    </u-row>
    <view class="op-p-x-20 op-p-y-30 op-bg-fff op-m-20 new-data-view-content">
      <view class="op-flex op-m-b-20">
        <view>
          <span v-if="title" class="op-m-r-20">{{ title }}</span>
          <span class="new-data-view-add op-m-b-20">新增数据</span>
        </view>
        <view class="op-flex-1">
          <u-text text="约15分钟更新一次" align="right" size="12" color="#909399"></u-text>
        </view>
      </view>
      <u-row customStyle="margin-bottom: 10px">
        <u-col :span="12 / Object.keys(titleObj).length" v-for="(item, index) in Object.keys(titleObj)" :key="item">
          <u-text :text="newDataObj[item] || 0" align="center" size="20" customStyle="margin-bottom: 10px"></u-text>
          <u-text :text="titleObj[item]" align="center" color="#909399"></u-text>
        </u-col>
      </u-row>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    titleObj: {
      type: Object,
      default: () => {}
    },
    newDataObj: {
      type: Object,
      default: () => {}
    },
    columnsShop: {
      type: Array,
      default: () => []
    },
    showSelect: {
      type: Boolean,
      default: false
    },
    showTime: {
      type: Boolean,
      default: true
    },
    selectShop: {
      type: Object,
      default: () => {}
    },
    title: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      showShop: false
    }
  },
  methods: {
    confirmHandler(val) {
      let value = val && val.value && val.value.length ? val.value[0] : null
      this.$emit('changeShop', value)
      this.showShop = false
    }
  }
}
</script>

<style lang="scss" scoped>
.new-data-view {
  &-content {
    border-radius: 10rpx;
    .op-m-r-20 {
      color: #3c5efe;
      font-weight: 600;
    }
  }
  &-add {
    font-weight: 600;
  }
  &__tag {
    // border: 1rpx solid #909399;
    height: 56rpx;
    border-radius: 10rpx;
    font-size: 32rpx;
    font-weight: 600;
    position: relative;
    padding: 0 16rpx;
    color: #3c5efe;
    // &-title {
    //   white-space: nowrap;
    //   text-overflow: ellipsis;
    //   overflow: hidden;
    //   width: 85%;
    //   line-height: 56rpx;
    // }
  }
}
</style>
