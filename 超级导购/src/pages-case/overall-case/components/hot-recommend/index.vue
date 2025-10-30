<template>
  <view class="recommend" :style="recommendStyle" v-if="dataList.length">
    <view class="recommend-head">
      <view class="recommend-line"></view>
      <view class="recommend-text">
        <text v-if="!list.length">没有找到相关内容，</text>
        猜你喜欢
      </view>
      <view class="recommend-line"></view>
    </view>
    <template v-if="showWaterFall">
      <view class="case-list">
        <view class="waterfall flex" :style="{ padding: '0' }">
          <view class="waterfall-left" id="left" :style="{ 'margin-right': offsetW + 'rpx', width: waterfallWidth }">
            <view style="width: 100%" v-for="(leftItem, leftIndex) in leftList" :key="leftIndex">
              <CaseItem :item="leftItem" :itemStyle="itemStyle" type="left"></CaseItem>
            </view>
          </view>
          <view class="waterfall-right" id="right" :style="{ width: waterfallWidth }">
            <view style="width: 100%" v-for="(rightItem, rightIndex) in rightList" :key="rightIndex">
              <CaseItem :item="rightItem" :itemStyle="itemStyle" type="right"></CaseItem>
            </view>
          </view>
        </view>
      </view>
    </template>
    <template v-if="!showWaterFall">
      <view class="op-p-t-20">
        <DisusedProduct :dataList="dataList"></DisusedProduct>
      </view>
    </template>
  </view>
</template>

<script>
import CaseItem from '@/components/business/case-scroll-list/item.vue'
import DisusedProduct from '@/components/business/case-scroll-list/disusedProduct'
export default {
  components: { CaseItem, DisusedProduct },
  props: {
    list: {
      type: Array,
      default: () => []
    },
    recommendStyle: {
      type: String,
      default: ''
    },
    offsetW: {
      type: Number,
      default: 24
    },
    itemStyle: {
      type: String,
      default: ''
    },
    showWaterFall: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      businessType: '',
      dataList: [],
      leftList: [],
      rightList: [],
      current: 0,
      timer: null
    }
  },
  computed: {
    waterfallWidth() {
      return `calc(50% - ${this.offsetW / 2}rpx)`
    }
  },
  watch: {
    dataList(val) {
      // 数据追加，如果只是改变数据重新渲染，length长度一样，那么在这之前应该先调clear方法
      if (val.length > this.leftList.length + this.rightList.length) {
        if (this.showWaterFall) {
          this.pushQueue()
        }
      } else if (!val.length) {
        this.clear()
      }
    }
  },
  methods: {
    async initData(params = {}) {
      this.getFullSearchYourLikes(params)
    },
    // 获取猜你喜欢列表数据
    async getFullSearchYourLikes(params) {
      const _params = this.$deepClone(params)
      // 不存在业务类型的时候 默认精品案例
      if (!_params?.businessType) {
        _params.businessType = 'DESIGN_CASE'
      }
      const { status, data } = await this.$http('case/fullSearchYourLikes', params)
      if (!status) {
        return
      }
      this.dataList = (data?.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          image: next.coverImg,
          biType: `${next.businessType}-full-search-your-likes`
        })
        return prev
      }, [])
    },

    // 清除数据，用于重新渲染
    clear() {
      this.leftList = []
      this.rightList = []
      this.current = 0
      clearTimeout(this.timer)
    },
    // 渲染队列
    pushQueue() {
      if (this.leftList.length + this.rightList.length >= this.dataList.length) {
        this.$emit('load', {
          total: this.current,
          leftList: this.leftList,
          rightList: this.rightList
        })
        return
      }
      this.timer && clearTimeout(this.timer)
      // 高度计算越精确 延时需要设置的值越高
      this.timer = setTimeout(() => {
        const query = uni.createSelectorQuery().in(this)
        query.select('#left').boundingClientRect()
        query.select('#right').boundingClientRect()
        query.exec((res) => {
          const leftHeight = res[0].height // 获取左边列表的高度
          const rightHeight = res[1].height // 获取右边列表的高度
          if (this.dataList.length) {
            leftHeight <= rightHeight ? this.leftList.push(this.dataList[this.current]) : this.rightList.push(this.dataList[this.current])
            this.current++
            this.pushQueue() // 执行下一个队列
          }
        })
      }, 100)
    }
  }
}
</script>

<style lang="scss" scope>
.recommend {
  padding: 36rpx 36rpx 300rpx 36rpx;
  .recommend-head {
    display: flex;
    align-items: center;
    justify-content: center;
    .recommend-line {
      width: 60rpx;
      height: 1rpx;
      border-bottom: 1rpx solid #d8d8d8;
    }
    .recommend-text {
      margin: 0 30rpx;
      font-size: 36rpx;
      font-weight: 500;
      color: #666;
    }
  }
  .case-list {
    margin-top: 36rpx;
  }
}

.waterfall {
  &.flex {
    display: flex;
    width: 100%;
    height: auto;
    box-sizing: border-box;
  }
  &-left,
  &-right {
    flex: 1;
    height: max-content;
  }
}
</style>
