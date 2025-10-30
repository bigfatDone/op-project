<template>
  <view class="package-detail__space-config package-detail__card op-m-t-50 op-p-x-lg">
    <view class="package-detail__head">
      <view class="package-detail__head-bg op-flex-xy-center">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="imageConfig.pricePackageTitleGg"
          bgColor="transparent"
          width="390rpx"
          height="100rpx"
        ></sl-image-custom>
        <view class="package-detail__head-title">空间增配</view>
      </view>
    </view>

    <view class="space-config__content">
      <view class="space-config__tabs op-flex-xy-center op-flex-between op-flex-wrap">
        <view
          v-for="(spaceItem, spaceIndex) in packageColumnList"
          :key="spaceIndex"
          class="space-config__tabs-item"
          :class="{ 'space-config__tabs-item--active': currentSpaceIndex === spaceIndex }"
          :style="{ fontSize: calculateFontSize(spaceItem.columnName) }"
          @click="handleClickSpace(spaceIndex)"
        >
          {{ spaceItem.columnName }}
        </view>
        <!-- 用来占位的 -->
        <view
          class="space-config__tabs-item flex-item-hide"
          v-for="otherItem in 3 - (packageColumnList.length % 3 || 3)"
          :key="otherItem"
        ></view>
      </view>
      <view class="space-config__products" v-if="packageColumnList[currentSpaceIndex]">
        <view v-if="packageColumnList[currentSpaceIndex].columnName === '西厨空间'">
          <view class="products-item__name">{{ packageColumnList[currentSpaceIndex].columnName }}</view>
          <view class="products-item__description">
            {{ packageColumnList[currentSpaceIndex].businessInfoList[0].businessInfo.packageName }}
          </view>
        </view>
        <view>
          <template v-if="packageColumnList[currentSpaceIndex].columnName === '西厨空间'">
            <Xichu
              v-if="packageColumnList[currentSpaceIndex]"
              :packageData="packageColumnList[currentSpaceIndex]"
              :getSelectedBusinessIdsData="getSelectedBusinessIdsData"
              :addData="addData"
              :snapshotJson="snapshotJson"
              @setSpacePackageData="setSpacePackageData"
            ></Xichu>
          </template>
          <template v-else-if="packageColumnList[currentSpaceIndex].columnName === '餐桌椅'">
            <Canzhuoyi
              :packageData="packageColumnList[currentSpaceIndex]"
              :key="canZhuoyiIndex"
              :selectedBusinessIdsData="selectedBusinessIdsData"
              @handleAddData="handleAddData"
              @handleRemoveData="handleRemoveData"
            ></Canzhuoyi>
          </template>
          <template v-else-if="packageColumnList[currentSpaceIndex].columnName === '卫浴空间'">
            <Weiyu
              :packageData="packageColumnList[currentSpaceIndex]"
              :businessInfoList="packageColumnList[currentSpaceIndex].businessInfoList"
              :key="weiYuIndex"
              :getSelectedBusinessIdsData="getSelectedBusinessIdsData"
              :addData="addData"
              :snapshotJson="snapshotJson"
              @setSpacePackageData="setSpacePackageData"
            ></Weiyu>
          </template>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { imageConfig, handleRuleData } from '@/pages-price-package/static/config'
import { handlePathV2, isObject, isArray } from '@/utils/tools'

import Xichu from './components/xichu'
import Canzhuoyi from './components/canzhuoyi'
import Weiyu from './components/weiyu'
export default {
  components: {
    Xichu,
    Canzhuoyi,
    Weiyu
  },
  props: {
    // 栏目配置
    packageColumnList: {
      type: Array,
      default: () => []
    },
    // 已选数据
    // 西厨空间、卫浴空间属于独立的套餐 所以内部有自己的选择逻辑
    // 餐桌椅在后端的设计上又直属于13800套餐 所以这里使用13800套餐的增删逻辑
    selectedBusinessIdsData: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      imageConfig,
      // 当前选择产品下标
      currentSpaceIndex: 0,
      // 已选套餐数据 唯一类型map数据
      selectedPackageData: {},
      // 已选套餐数据 套餐下的套餐json数据
      snapshotJson: {}
    }
  },
  methods: {
    // 处理路径
    handlePath(path, size = 1024) {
      // let pro = false
      // if (this.options.businessType === 'DESIGN_CASE' || this.options.businessType === 'TEMPLATE_CASE') {
      //   pro = true
      // }
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '24rpx'
      if (str && str.length > 6) {
        fontSize = '22rpx'
      }
      if (str && str.length > 8) {
        fontSize = '18rpx'
      }
      return fontSize
    },
    // 获取套餐内容
    getBusinessInfoList(packageColumnList, currentSpaceIndex) {
      return packageColumnList[currentSpaceIndex]?.businessInfoList || []
    },
    // 西厨空间、卫浴空间属于独立的套餐 所以内部有自己的选择逻辑
    // 餐桌椅在后端的设计上又直属于13800套餐 所以这里使用13800套餐的增删逻辑
    // 添加数据
    handleAddData(item) {
      this.$emit('handleAddData', item)
    },
    // 删除数据
    handleRemoveData(item) {
      this.$emit('handleRemoveData', item)
    },
    // 切换产品
    handleClickSpace(spaceIndex) {
      this.currentSpaceIndex = spaceIndex
    },
    // 处理已选数据的格式
    getSelectedBusinessIdsData(selectedData) {
      const getMiniData = (data, isFirst = false) => {
        if (!data) {
          return isFirst ? {} : []
        }
        if (isFirst) {
          return Object.keys(data).reduce((prev, next) => {
            prev[next] = getMiniData(data[next])
            return prev
          }, {})
        } else if (isArray(data)) {
          return data.map((item) => item.businessId)
        } else if (isObject(data)) {
          return Object.keys(data).reduce((prev, next) => {
            prev.push(...getMiniData(data[next]))
            return prev
          }, [])
        }
      }
      return getMiniData(selectedData, true)
    },
    // 添加数据
    addData(selectedData, data) {
      const uniqueType = data?.uniqueType || ''
      if (!uniqueType) {
        return
      }
      const _selectedData = this.$deepClone(selectedData)
      _selectedData[uniqueType] = handleRuleData(_selectedData[uniqueType], data)
      return _selectedData
    },
    // 设置套餐数据
    setSpacePackageData(data) {
      const { packageData, spacePackageData, snapshotJson } = data
      this.selectedPackageData[packageData.id] = spacePackageData
      this.snapshotJson[packageData.id] = snapshotJson
    },
    // 提供给父组件获取数据
    getPackageData() {
      return this.selectedPackageData
    },
    // 提供给父组件设置数据
    setPackageSnapshotJson(spaceSnapshotJson) {
      this.snapshotJson = spaceSnapshotJson
    },
    // 提供给父组件获取数据
    getPackageSnapshotJson() {
      return this.snapshotJson
    }
  }
}
</script>
<style lang="scss" scoped>
.package-detail__space-config {
  position: relative;
  min-height: 200rpx;
  .space-config__content {
    padding-top: 60rpx;
  }

  .space-config__tabs {
    position: relative;
    min-width: 100%;
    border-bottom: 1px solid #eeeeee;

    .space-config__tabs-item {
      min-width: 180rpx;
      font-size: 28rpx;
      padding: 14rpx 5rpx;
      font-weight: 400;
      text-align: center;
      color: #e08656;
      position: relative;
      &--active::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        margin: auto;
        width: 110rpx;
        height: 5rpx;
        background: #e08656;
      }
    }
  }
  .space-config__products {
    .products-item__name {
      font-size: 36rpx;
      font-weight: 400;
      color: #6a6056;
      line-height: 48rpx;
      text-align: center;
      margin-top: 24rpx;
    }
    .products-item__description {
      font-size: 24rpx;
      font-weight: 400;
      color: #e08656;
      line-height: 48rpx;
      text-align: center;
    }
  }
}
</style>
