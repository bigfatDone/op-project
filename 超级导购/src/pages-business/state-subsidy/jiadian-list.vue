<template>
  <view class="op-choose-jiadian">
    <!-- 滚动列表模块 -->
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList">
      <view slot="head">
        <sl-search v-model="keyword" clearabled placeholder="请输入商品名称" @onSearch="onSearch()" @onClear="onSearch()">
          <template #right v-if="tabsList.length">
            <view class="op-m-l-base jiadian-btn" @click="showScreen = true" :style="{ backgroundColor: activityColor }">
              <sl-icon
                label="筛选"
                labelPos="right"
                labelSize="28rpx"
                labelColor="#fff"
                space="5"
                name="shaixuan"
                color="#fff"
                size="14"
              ></sl-icon>
            </view>
          </template>
        </sl-search>
      </view>
      <view class="op-case-content" slot="content" v-if="dataList.length">
        <view class="op-case-content-box op-p-x-lg op-p-b-lg">
          <view class="op-p-lg case-item op-flex" v-for="(item, index) in dataList" :key="index" @click="choosejiadian(item)">
            <view class="op-flex-xy-center" style="width: 60rpx; margin-right: 24rpx">
              <view
                class="case-checkbox op-flex-xy-center"
                :style="{ backgroundColor: getBgCheckBox(item), borderColor: getBorderCheckBox(item) }"
              >
                <u-icon v-if="item.checked" name="checkbox-mark" color="#FFFFFF"></u-icon>
              </view>
            </view>
            <view class="op-flex-1">
              <view class="case-title op-m-b-10">商品名称：{{ item.productName || '' }}</view>

              <view class="case-text op-m-b-10">规格型号：{{ item.productModel || '' }}</view>
              <view class="case-text op-m-b-10">{{ item.energyEfficiencyLevel || '' }}</view>
              <view class="case-text op-m-b-10">上限价：￥{{ item.productMaxPrice || '' }}</view>
            </view>
          </view>
        </view>
      </view>
      <view slot="foot">
        <view class="safe-padding-bottom">
          <view class="op-choose-footer op-p-lg" @click="handleAdd">
            <view class="op-choose-footer-btn" :style="{ backgroundColor: activityColor }">确定添加</view>
          </view>
        </view>
      </view>
    </sl-scroll-page>
    <view>
      <u-popup
        :show="showScreen"
        :closeOnClickOverlay="true"
        :safeAreaInsetBottom="false"
        @close="closeScreen"
        mode="right"
        bgColor="transparent"
      >
        <view class="screen-all" :style="screenStyle">
          <view class="op-m-b-lg title-tab">品类</view>
          <view class="product-list op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in tabsList"
              class="item"
              :style="item === tabType ? textBg : ''"
              :key="index"
              @click="tabChange(item)"
            >
              {{ item }}
            </view>
          </view>
        </view>
        <view class="screen-handle">
          <view class="button reset-button" @click="closeScreen" :style="textBg">取消</view>
          <view class="button confirm-button" @click="confirm" :style="{ backgroundColor: activityColor }">确定</view>
        </view>
      </u-popup>
    </view>
  </view>
</template>
<script>
import { asyncdDelay, objectToStyle } from '@/utils/tools'
import Storage from '@/utils/storage.js'
import { hexToRgb } from '@/pages-business/static/stateSubsidy'
export default {
  data() {
    return {
      dataList: [],
      dataListCache: [],
      total: 0,
      tabsList: [],
      tabType: '全部',
      activityId: '',
      keyword: '',
      showScreen: false,
      activityColor: '',
      lastSelectType: '全部',
      categoryType: '',
      lastCategoryItem: null,
      isMultipleSelection: '0',
      // 1 单选
      isCategoryDiscountCode: '1'
    }
  },
  computed: {
    screenStyle() {
      return objectToStyle({
        height: `calc(100vh - 120rpx)`,
        overflow: 'hidden',
        overflowY: 'auto',
        padding: '24rpx 36rpx 0 36rpx',
        boxSizing: 'border-box',
        width: '650rpx'
      })
    },
    // 选中样式
    textStyle() {
      return objectToStyle({
        color: this.activityColor
      })
    },
    // 名称底色
    textBg() {
      const { r, g, b } = hexToRgb(this.activityColor)
      return objectToStyle({
        backgroundColor: ` rgba(${r},${g},${b}, 0.25)`,
        color: this.activityColor
      })
    }
  },
  methods: {
    getBgCheckBox(item) {
      return item.checked ? this.activityColor : ''
    },
    getBorderCheckBox(item) {
      return item.checked ? this.activityColor : ''
    },
    onSearch() {
      if (this.keyword === '') {
        this.dataList = this.dataListCache
        return
      }
      this.dataList = this.dataListCache.filter((item) => {
        return item.productName.includes(this.keyword)
      })
    },
    tabChange(val) {
      // 保存上一次选择的类型
      this.lastSelectType = this.tabType
      this.tabType = val
    },
    choosejiadian(item) {
      // 单选
      if (this.isMultipleSelection === '0' && this.lastCategoryItem && this.lastCategoryItem.id !== item.id) {
        this.lastCategoryItem.checked = false
      }
      this.lastCategoryItem = item
      this.$set(item, 'checked', !item.checked)
    },
    async handleAdd() {
      const selectList = this.dataList.filter((item) => item.checked)
      if (!selectList.length) {
        this.$Toast('请选择商品!')
        return
      }

      // 1 单品类才验证
      if (this.isCategoryDiscountCode === '1') {
        // N类多选 一级不能跟其他混
        if (this.isMultipleSelection === '1') {
          const firstLevelList = selectList.filter((item) => {
            return item.energyEfficiencyLevel === '一级'
          })
          if (firstLevelList.length && selectList.length > firstLevelList.length) {
            this.$Toast('一级能效不可与二级或无能效合并支付，但二级能效可以和无能效的合并支付')
            return
          }
        }
      }

      this.postMessageWxMp(selectList)

      await asyncdDelay(100)

      uni.navigateBack({
        delta: 1
      })
    },
    // 小程序下的通信
    postMessageWxMp(selectList) {
      uni.$emit('on-selector-jiadian', {
        selectList
      })
    },
    async getDataList() {
      const { status, message, data } = await this.$http(
        'stateSubsidy/getSubsidyJiddianList',
        { activityId: this.activityId },
        {
          loading: '正在加载商品',
          hasToast: false
        }
      )
      if (!status) {
        this.$Toast(message || '商品获取失败')
        return
      }
      data.forEach((item) => {
        item.checked = false
      })

      // 筛选出对应的品类数据
      this.dataList = data.filter((item) => {
        return item.productCategory === this.categoryType
      })
      this.dataListCache = JSON.parse(JSON.stringify(this.dataList))
    },
    closeScreen() {
      this.showScreen = false
      this.tabType = this.lastSelectType
    },
    confirm() {
      this.showScreen = false
      if (this.tabType === '全部') {
        this.dataList = this.dataListCache
        return
      }
      // 二级类目
      this.dataList = this.dataListCache.filter((item) => {
        return item.productSubCategory === this.tabType
      })
    }
  },
  onLoad(options) {
    this.activityId = options?.activityId
    this.activityColor = options?.activityColor
    this.categoryType = options?.category
    this.isMultipleSelection = options?.isMultipleSelection
    this.isCategoryDiscountCode = options?.isCategoryDiscountCode
    const subCategory = Storage.getItem('jiadianSubCategoryList')
    if (subCategory) {
      this.tabsList = subCategory.split(',')
      this.tabsList.unshift('全部')
    }
    this.getDataList()
  }
}
</script>
<style lang="scss" scoped>
.screen-all {
  background: #fff;
  overflow-y: auto;
}
.jiadian-btn {
  background: #4378ff;
  border-radius: 32rpx;
  padding: 16rpx 16rpx;
}
.title-tab {
  font-size: 34rpx;
  margin-left: 12rpx;
  color: #333;
  font-weight: 600;
}
.product-list {
  .item {
    box-sizing: border-box;
    padding: 0 10rpx;
    width: 30%;
    margin: 0 1.5% 16rpx 1.5%;
    height: 70rpx;
    line-height: 70rpx;
    text-align: center;
    font-size: 24rpx;
    font-weight: 400;
    color: #666;
    background: #eee;
    border-radius: 38rpx;
    &.active {
      background: #e9f1fc;
      color: #4378ff;
    }
  }
}
.op-case-content-box {
  .case-item {
    background-color: #fff;
    border-radius: 16rpx;
    margin-bottom: 24rpx;
  }
  .case-title {
    font-weight: 600;
    font-size: 28rpx;
    color: #333333;
    line-height: 42rpx;
  }
  .case-text {
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
  }
  .case-input {
    font-weight: 400;
    font-size: 28rpx;
    color: #666666;
  }
  .input-class {
    border: 2rpx solid #c0c0c0;
    border-radius: 8rpx;
    font-weight: 600;
    font-size: 28rpx;
    color: #ff853f;
    padding: 12rpx 18rpx;
    text-align: center;
  }
  .num-btn {
    width: 40rpx;
    height: 40rpx;
    background: #f5f5f5;
    border-radius: 8rpx;
    text-align: center;
    line-height: 40rpx;
  }
  .case-checkbox {
    width: 36rpx;
    height: 36rpx;
    background-color: transparent;
    border: 1px solid #c8c9cc;
    border-radius: 100%;
    &.active {
      background-color: #4367ff;
      border-color: #4367ff;
    }
  }
}
.op-choose-footer {
  text-align: center;
  &-btn {
    color: #ffffff;
    background-color: #4367ff;
    height: 88rpx;
    line-height: 88rpx;
    font-size: 32rpx;
    font-weight: 400;
    border-radius: 44rpx;
  }
}
.screen-handle {
  background: #fff;
  height: 120rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  .button {
    width: 40%;
    height: 80rpx;
    line-height: 80rpx;
    border-radius: 40rpx;
    text-align: center;
    font-size: 32rpx;
    font-weight: 400;
  }
  .confirm-button {
    background: #3278ff;
    color: #fff;
    margin-right: 10rpx;
  }
  .reset-button {
    color: #3278ff;
    background: #d2deff;
    margin-right: 10rpx;
    margin-left: 5rpx;
  }
}
</style>
