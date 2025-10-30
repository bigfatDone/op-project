<template>
  <view class="package-detail__package-standard">
    <view>
      <sl-image-custom :lazyLoad="true" :src="handlePath(coverImageList[0].path, 1025)" width="100%" mode="widthFix"></sl-image-custom>
    </view>
    <template v-for="(columnItem, columnIndex) in packageColumnList">
      <view :key="columnIndex">
        <ConfigDetail v-if="columnItem.columnName === '详细配置'" :list="columnItem.businessInfoList" padding="24rpx"></ConfigDetail>

        <view class="case-show op-m-x-lg" v-else-if="columnItem.columnName === '案例展示'">
          <view class="package-detail__module-title">
            <span class="package-detail__module-title--left"></span>
            案例展示
            <span class="package-detail__module-title--right"></span>
          </view>
          <view class="case-show__content">
            <swiper
              :autoplay="true"
              :indicator-dots="false"
              :interval="3000"
              class="case-show__swiper"
              :style="{ height: '410rpx' }"
              @change="caseSwiperChange"
            >
              <swiper-item v-for="(caseItem, caseIndex) in columnItem.businessInfoList" :key="caseIndex" @click="clickCaseSwiper(caseItem)">
                <view class="op-flex-xy-center">
                  <view class="case-show__swiper--title">{{ caseItem.businessInfo.title }}</view>
                </view>
                <view class="case-show__swiper--image op-p-t-lg" style="border-radius: 8rpx" v-if="caseItem.businessInfo">
                  <sl-image-custom
                    :lazyLoad="true"
                    :src="handlePath(caseItem.businessInfo.coverImg, 1025)"
                    width="100%"
                    mode="widthFix"
                    radius="8rpx"
                  ></sl-image-custom>
                </view>
              </swiper-item>
            </swiper>
            <view class="case-show__swiper-dots op-flex-x-center">
              <view
                class="case-show__swiper-dot"
                :class="{ 'case-show__swiper-dot--active': caseIndex === currentCaseDotIndex }"
                v-for="(caseItem, caseIndex) in columnItem.businessInfoList"
                :key="caseIndex"
              ></view>
            </view>
            <view class="case-show__footer--tips op-p-t-lg">点击图片查看案例详情</view>
          </view>
        </view>

        <view class="package-detail__card op-m-t-lg" v-else-if="columnItem.columnName === '门板花色'">
          <view class="package-detail__card-title--one">门/板/花/色</view>
          <view class="flower-color">
            <u-scroll-list :indicator="false">
              <view class="package-detail__tabs op-flex-xy-center op-flex-between">
                <view
                  v-for="(colorItem, colorIndex) in columnItem.businessInfoList"
                  :key="colorIndex"
                  @click="handleClickMenbanColor(colorItem, colorIndex)"
                >
                  <view
                    class="package-detail__tabs-item"
                    :class="{ 'package-detail__tabs-item--active': menbanCurrentColorIndex[1] === colorIndex }"
                  >
                    {{ colorItem.columnName }}
                  </view>
                </view>
              </view>
            </u-scroll-list>
            <view
              class="op-flex-xy-center op-flex-between op-flex-wrap"
              v-if="columnItem.businessInfoList[menbanCurrentColorIndex[1]].businessInfoList.length"
            >
              <view
                class="flower-color__children-item"
                v-for="(colorCItem, colorCIndex) in columnItem.businessInfoList[menbanCurrentColorIndex[1]].businessInfoList"
                :key="colorCIndex"
              >
                <view class="op-flex op-flex-end package-detail__selected-box" @click="handleClickColorData(colorCItem)">
                  <sl-image-custom
                    :lazyLoad="true"
                    :src="handlePath(colorCItem.businessInfo.coverImg, 100)"
                    width="140rpx"
                    height="140rpx"
                    radius="8rpx"
                  ></sl-image-custom>
                  <view
                    class="package-detail__selected op-flex op-flex-end op-flex-items-end"
                    v-if="(selectedBusinessIdsData['menbanhuase'] || []).includes(colorCItem.businessId)"
                  >
                    <view class="package-detail__selected-icon">
                      <sl-icon name="case-xuanze" color="#fff" size="20" bold></sl-icon>
                    </view>
                  </view>
                </view>
                <view class="package-detail__item-sku-name">
                  {{ colorCItem.businessInfo.skuName }}
                </view>
                <view class="package-detail__item-btn-add op-flex-xy-center" @click="handleClickAddItem(colorCItem, 'menbanhuase')">
                  <view class="package-detail__item-btn-bg">
                    <sl-icon
                      v-if="(selectedBusinessIdsData['menbanhuase'] || []).includes(colorCItem.businessId)"
                      name="jian"
                      color="red"
                      size="18"
                    ></sl-icon>
                    <sl-icon v-else name="jia" color="#ff8845" size="18"></sl-icon>
                  </view>
                </view>
              </view>
              <!-- 用来占位的 -->
              <view
                class="flower-color__children-item flex-item-hide"
                v-for="otherItem in 4 - (columnItem.businessInfoList[menbanCurrentColorIndex[1]].businessInfoList.length % 4 || 4)"
                :key="otherItem"
              ></view>
            </view>
          </view>
        </view>

        <view class="package-detail__card op-m-t-lg" v-else-if="columnItem.columnName === '台面花色'">
          <view class="package-detail__card-title--one">台/面/花/色</view>
          <view class="flower-color op-m-t-lg">
            <view class="op-flex-xy-center op-flex-between op-flex-wrap" v-if="columnItem.businessInfoList[0].businessInfoList.length">
              <view
                class="flower-color__children-item"
                v-for="(colorCItem, colorCIndex) in columnItem.businessInfoList[0].businessInfoList"
                :key="colorCIndex"
              >
                <view class="op-flex op-flex-end package-detail__selected-box" @click="handleClickColorData(colorCItem)">
                  <sl-image-custom
                    :lazyLoad="true"
                    :src="handlePath(colorCItem.businessInfo.coverImg, 100)"
                    width="140rpx"
                    height="140rpx"
                    radius="8rpx"
                  ></sl-image-custom>
                  <view
                    class="package-detail__selected op-flex op-flex-end op-flex-items-end"
                    v-if="(selectedBusinessIdsData['taimianhuase'] || []).includes(colorCItem.businessId)"
                  >
                    <view class="package-detail__selected-icon">
                      <sl-icon name="case-xuanze" color="#fff" size="20" bold></sl-icon>
                    </view>
                  </view>
                </view>
                <view class="package-detail__item-sku-name">
                  {{ colorCItem.businessInfo.skuName }}
                </view>
                <view class="package-detail__item-btn-add op-flex-xy-center" @click="handleClickAddItem(colorCItem, 'taimianhuase')">
                  <view class="package-detail__item-btn-bg">
                    <sl-icon
                      v-if="(selectedBusinessIdsData['taimianhuase'] || []).includes(colorCItem.businessId)"
                      name="jian"
                      color="red"
                      size="18"
                    ></sl-icon>
                    <sl-icon v-else name="jia" color="#ff8845" size="18"></sl-icon>
                  </view>
                </view>
              </view>
              <!-- 用来占位的 -->
              <view
                class="flower-color__children-item flex-item-hide"
                v-for="otherItem in 4 - (columnItem.businessInfoList[0].businessInfoList.length % 4 || 4)"
                :key="otherItem"
              ></view>
            </view>
          </view>
        </view>

        <view class="package-detail__card op-m-t-lg" v-else-if="columnItem.columnName === '厨电百货配置'">
          <view class="package-detail__card-title--one">厨/电/百/货/配/置</view>
          <view>
            <view v-for="(kitchenElectricItem, kitchenElectricIndex) in columnItem.businessInfoList" :key="kitchenElectricIndex">
              <view class="kitchen-electric__group-title">{{ kitchenElectricItem.columnName }}</view>
              <u-scroll-list :indicator="false">
                <view class="package-detail__tabs op-flex-xy-center op-flex-between">
                  <view
                    v-for="(patternItem, patternIndex) in kitchenElectricItem.businessInfoList"
                    :key="patternIndex"
                    @click="handleClickPattern(kitchenElectricIndex, patternIndex)"
                  >
                    <view
                      class="package-detail__tabs-item"
                      :class="{ 'package-detail__tabs-item--active': patternIndex === kitchenElectricConfig[kitchenElectricIndex] }"
                    >
                      {{ patternItem.columnName }}
                    </view>
                  </view>
                </view>
              </u-scroll-list>

              <template v-if="judgeFormat(kitchenElectricItem, kitchenElectricIndex) === 'package'">
                <PackageProductsItem
                  :packageProductsData="handleProductFormat(kitchenElectricItem, kitchenElectricIndex)"
                  padding="0"
                  :active="
                    (selectedBusinessIdsData['kitchenElectric'] || []).includes(
                      handleProductFormat(kitchenElectricItem, kitchenElectricIndex).businessId
                    )
                  "
                >
                  <view slot="addBtn">
                    <view
                      class="package-detail__item-btn-add op-flex-xy-center"
                      @click="
                        handleClickAddItem(
                          handleProductFormat(kitchenElectricItem, kitchenElectricIndex),
                          'kitchenElectric',
                          kitchenElectricIndex
                        )
                      "
                    >
                      <view class="package-detail__item-btn-bg">
                        <sl-icon
                          v-if="
                            (selectedBusinessIdsData['kitchenElectric'] || []).includes(
                              handleProductFormat(kitchenElectricItem, kitchenElectricIndex).businessId
                            )
                          "
                          name="jian"
                          color="red"
                          size="18"
                        ></sl-icon>
                        <sl-icon v-else name="jia" color="#ff8845" size="18"></sl-icon>
                      </view>
                    </view>
                  </view>
                </PackageProductsItem>
              </template>
              <template v-if="judgeFormat(kitchenElectricItem, kitchenElectricIndex) === 'sku'">
                <ProductsItem
                  :productsData="handleProductFormat(kitchenElectricItem, kitchenElectricIndex)"
                  :active="
                    (selectedBusinessIdsData['kitchenElectric'] || []).includes(
                      handleProductFormat(kitchenElectricItem, kitchenElectricIndex).businessId
                    )
                  "
                >
                  <view slot="addBtn">
                    <view
                      class="package-detail__item-btn-add op-flex-xy-center"
                      @click="
                        handleClickAddItem(
                          handleProductFormat(kitchenElectricItem, kitchenElectricIndex),
                          'kitchenElectric',
                          kitchenElectricIndex
                        )
                      "
                    >
                      <view class="package-detail__item-btn-bg">
                        <sl-icon
                          v-if="
                            (selectedBusinessIdsData['kitchenElectric'] || []).includes(
                              handleProductFormat(kitchenElectricItem, kitchenElectricIndex).businessId
                            )
                          "
                          name="jian"
                          color="red"
                          size="18"
                        ></sl-icon>
                        <sl-icon v-else name="jia" color="#ff8845" size="18"></sl-icon>
                      </view>
                    </view>
                  </view>
                </ProductsItem>
              </template>
            </view>
          </view>
        </view>
      </view>
    </template>
  </view>
</template>

<script>
import { handlePath, btnCollector, getObjectFindKey, getArrayToObject } from '@/utils/tools'
import { getDescriptionList } from '@/pages-price-package/static/config'
import { Modal } from '@/utils/dialog'

import ConfigDetail from './config-detail.vue'
// 套餐-产品组件V1
import ProductsItem from '../../components/products-item'
// 套餐-产品组合组件
import PackageProductsItem from '@/pages-price-package/cupboard/package-detail/components/package-products-item'

export default {
  components: {
    ConfigDetail,
    ProductsItem,
    PackageProductsItem
  },
  props: {
    // 封面图
    coverImageList: {
      type: Array,
      default: () => []
    },
    // 已选数据
    selectedData: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 栏目配置
    packageColumnList: {
      type: Array,
      default: () => []
    },
    // 已选数据
    selectedBusinessIdsData: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      // 案例swiper当前激活项
      currentCaseDotIndex: 0,
      // 门板花色当前激活项
      menbanCurrentColorIndex: [2, 0],
      // 厨电百货配置项 数组下标对应第一层结构的下标，数组的值表示子级结构的下标
      kitchenElectricConfig: [0, 0, 0]
    }
  },
  methods: {
    getDescriptionList,
    // 处理路径
    handlePath(path, size = 1024) {
      // let pro = false
      // if (this.options.businessType === 'DESIGN_CASE' || this.options.businessType === 'TEMPLATE_CASE') {
      //   pro = true
      // }
      return handlePath(path, size)
    },
    // 判断格式
    judgeFormat(dataInfo, dataIndex) {
      const _businessType = dataInfo?.businessInfoList[this.kitchenElectricConfig[dataIndex]]?.businessInfoList[0]?.businessType || ''
      return _businessType
    },
    // 处理套餐格式
    handleCombinationFormat(dataInfo, dataIndex) {
      const _extractedInfoList = dataInfo?.businessInfoList[this.kitchenElectricConfig[dataIndex]]?.businessInfoList[0] || {}
      return _extractedInfoList
    },
    // 处理数据格式
    handleProductFormat(dataInfo, dataIndex) {
      const _businessInfoList = dataInfo?.businessInfoList[this.kitchenElectricConfig[dataIndex]]?.businessInfoList[0] || {}
      return _businessInfoList
    },
    // 点击案例轮播
    clickCaseSwiper(data) {
      const caseData = data?.businessInfo
      btnCollector('sale-tool-cupboard-package-case-click')
      if (!caseData) {
        // this.$Toast('案例不存在')
        return
      }
      let routeName = ''
      const params = {
        businessType: caseData.businessType || caseData.type,
        biType: caseData.biType || 'cupboard-package-case',
        marketClassify: ''
      }
      switch (params.businessType) {
        case 'DESIGN_CASE':
        case 'TEMPLATE_CASE':
        case 'LOCAL_CASE':
        case 'KN_CASE':
          routeName = 'case-info'
          params.caseId = caseData.id
          break
        default:
      }
      this.$jumpTo({
        name: routeName,
        params: params
      })
    },
    // 轮播切换事件
    caseSwiperChange(event) {
      this.currentCaseDotIndex = event.detail.current
    },
    // 点击切换门板花色类型
    handleClickMenbanColor(colorItem, colorIndex) {
      const _currentColorIndex = this.$deepClone(this.menbanCurrentColorIndex)
      _currentColorIndex[1] = colorIndex
      this.$set(this, 'menbanCurrentColorIndex', _currentColorIndex)
    },
    // 点击花色弹出案例组件
    handleClickColorData(colorItem) {
      this.$emit('showCasePopup', colorItem)
    },
    // 点击添加数据
    async handleClickAddItem(item, operationType, kitchenElectricIndex) {
      const _item = this.$deepClone(item)
      // 当前产品对应的唯一类型
      let uniqueType = ''
      // 从上到下的完整链路ID 例如[门板升级,尊享版,超晶板C级,宣纸白]
      let ids = []
      console.log('operationType', operationType)
      if (operationType === 'menbanhuase') {
        const oneItem = this.packageColumnList[this.menbanCurrentColorIndex[0]]
        const twoItem = oneItem.businessInfoList[this.menbanCurrentColorIndex[1]]
        ids = [oneItem.id, twoItem.id, item.id]
        uniqueType = operationType
      } else if (operationType === 'taimianhuase') {
        const oneItem = this.packageColumnList[3]
        const twoItem = oneItem.businessInfoList[this.menbanCurrentColorIndex[1]]
        ids = [oneItem.id, twoItem.id, item.id]
        uniqueType = operationType
      } else if (operationType === 'kitchenElectric') {
        const oneItem = this.packageColumnList[4]
        const twoItem = oneItem.businessInfoList[kitchenElectricIndex]
        const threeItem = twoItem.businessInfoList[this.kitchenElectricConfig[kitchenElectricIndex]]
        ids = [oneItem.id, twoItem.id, threeItem.id, item.id]
        uniqueType = operationType
      }
      _item.ids = ids
      _item.uniqueType = uniqueType
      // 当前产品所属的栏目ID
      _item.columnId = _item.packageColumnId
      console.log('标配 ids', ids)

      // 判断是否已选 再次点击则删除
      const isSelected = (this.selectedBusinessIdsData[uniqueType] || []).includes(item.businessId)
      if (isSelected) {
        this.$emit('handleRemoveData', _item)
        return
      }
      let ruleResult = null
      // 检查橱柜互斥规则
      if (operationType === 'kitchenElectric') {
        ruleResult = await this.ruleDetection(_item.ids[1])
      }
      // 检查花色互斥规则
      if (operationType === 'menbanhuase' || operationType === 'taimianhuase') {
        ruleResult = await this.ruleDetection(_item.ids[0])
      }
      // 互斥规则结果
      if (!ruleResult) {
        return
      }
      this.$emit('handleAddData', _item)
    },
    // 检查互斥规则
    ruleDetection(id) {
      return new Promise(async (resolve, reject) => {
        const mutexRules = {
          // 门板花色
          '7233878387998066494': {
            id: '7233878387998066570',
            message: '品质升级中已选门板花色，是否替换?'
          },
          // 台面花色
          '7233878387998066500': {
            id: '7233878387998066571',
            message: '品质升级中已选台面花色，是否替换?'
          },
          // 水槽
          '7233878387998066546': {
            id: '7233878387998066730',
            message: '品质升级中已选水槽，是否替换?'
          },
          // 拉篮
          '7233878387998066556': {
            id: '7233878387998066739',
            message: '品质升级中已选拉篮，是否替换?'
          },
          // 烟灶
          '7233878387998066530': {
            id: '7233878387998066753',
            message: '品质升级中已选烟灶，是否替换?'
          }
        }
        const mutexRule = mutexRules[id] || null
        if (!mutexRule?.id) {
          return resolve(true)
        }
        const targetData = getObjectFindKey(this.selectedData, mutexRule.id)
        const targetDataList = getArrayToObject(targetData)
        if (!targetDataList.length) {
          return resolve(true)
        }
        if (mutexRule) {
          Modal({
            title: '温馨提示',
            content: mutexRule.message,
            confirmText: '确定',
            cancelText: '取消',
            confirm: () => {
              this.$emit('handleClearData', mutexRule.id)
              resolve(true)
            },
            cancel: () => {
              resolve(false)
            }
          })
        } else {
          resolve(true)
        }
      })
    },
    // 点击切换款式
    handleClickPattern(parentIndex, patternIndex) {
      const kitchenElectricConfig = this.$deepClone(this.kitchenElectricConfig)
      kitchenElectricConfig[parentIndex] = patternIndex
      this.$set(this, 'kitchenElectricConfig', kitchenElectricConfig)
    }
  }
}
</script>
<style lang="scss" scoped>
.package-detail__package-standard {
  // 案例展示
  .case-show {
    .case-show__content {
      padding: 30rpx 0 24rpx;
      position: relative;
      border-radius: 16rpx;
    }
    .case-show__swiper--title {
      background: linear-gradient(105deg, #301b12, #833e20, #301b12);
      display: inline-block;
      padding: 10rpx 40rpx;
      font-size: 28rpx;
      font-weight: 400;
      color: #fffdfb;
      line-height: 1;
      text-align: center;
    }
    .case-show__footer--tips {
      text-align: center;
      font-size: 28rpx;
      font-weight: 400;
      color: #bda499;
    }
    .case-show__swiper-dots {
      position: absolute;
      bottom: 125rpx;
      left: 0;
      right: 0;
      margin: auto;
    }
    .case-show__swiper-dot {
      width: 50rpx;
      height: 4rpx;
      background: #fff;
      transition: all 0.3s;
      &--active {
        background: #ff8845;
      }
    }
  }
  // 花色
  .flower-color {
    position: relative;
    .flower-color__children-item {
      position: relative;
      width: calc((100% - 60rpx) / 4);
      margin-bottom: 16rpx;
    }
  }

  .kitchen-electric__group-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #6a6056;
    text-align: center;
    padding-top: 24rpx;
  }
}
</style>
