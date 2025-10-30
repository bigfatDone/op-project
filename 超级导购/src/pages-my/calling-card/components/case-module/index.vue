<template>
  <view class="calling-card__case-module">
    <view class="case-model-container op-card op-m-b-lg">
      <view class="case-model-title">
        <text class="title-text">{{ title }}</text>
        <div class="title-bottom"></div>
      </view>
      <view class="info">
        <view class="op-flex-x-center op-flex-wrap op-flex-between">
          <view v-for="(item, index) in caseList" :key="index" style="width: calc(50% - 6rpx)">
            <CaseItem :item="item" source="relatedDetail"></CaseItem>
          </view>
        </view>
        <u-empty v-if="!caseList.length" mode="list" text="暂时没有数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
      </view>
    </view>
  </view>
</template>

<script>
import CaseItem from '@/components/business/case-scroll-list/item.vue'

export default {
  components: { CaseItem },
  props: {
    title: {
      type: String,
      default: '甄选案例'
    },
    caseList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {}
  },
  created() {},
  methods: {}
}
</script>
<style lang="scss" scoped>
.calling-card__case-module {
  .case-model {
    &-container {
      .info {
        font-size: 26rpx;
        font-weight: 400;
        color: #666666;
        line-height: 37rpx;
        margin-top: 24rpx;
      }
      .add-data {
        font-size: 25rpx;
        font-weight: 400;
        color: #4378ff;
      }
    }
    &-title {
      position: relative;
      margin: 0 auto 24rpx;
      width: fit-content;
      font-size: 36rpx;
      font-weight: bold;
      color: #333;
      text-align: center;
      .title-text {
        position: relative;
        z-index: 1;
      }
      .title-bottom {
        position: absolute;
        left: 0;
        bottom: -4rpx;
        z-index: 0;
        display: block;
        content: '';
        width: 100%;
        height: 14rpx;
        background: linear-gradient(to bottom, #fff 0%, #c0d0f3 100%);
      }
    }
  }
}
.op-case-item-handle {
  display: flex;
  align-items: center;
  justify-content: space-around;
  margin-top: 12rpx;
  .btn {
    padding: 8rpx 40rpx;
    border-radius: 30rpx;
    font-size: 24rpx;
    font-weight: 400;
  }
  .close {
    background: #f8f0f4;
    color: #b76c6d;
  }
  .top {
    background: #eaeffb;
    color: #5375cd;
  }
}
</style>
