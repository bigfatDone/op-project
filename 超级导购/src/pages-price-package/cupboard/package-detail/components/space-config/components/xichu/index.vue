<template>
  <view class="pages-price-package__xichu-package">
    <view class="case-show">
      <view class="case-show__content">
        <swiper
          :indicator-dots="false"
          :current="currentCaseIndex"
          class="case-show__swiper"
          :style="{ height: '340rpx' }"
          @change="caseSwiperChange"
        >
          <swiper-item v-for="(caseItem, caseIndex) in businessInfoData.businessInfo.coverImageList" :key="caseIndex">
            <view class="case-show__swiper--image" style="border-radius: 8rpx">
              <sl-image-custom
                :lazyLoad="true"
                :src="handlePath(caseItem.path, 1024)"
                height="340rpx"
                mode="heightFix"
                radius="8rpx"
              ></sl-image-custom>
            </view>
          </swiper-item>
        </swiper>
        <view class="case-show__swiper-dots op-flex-x-center">
          <view
            class="case-show__swiper-dot"
            :class="{ 'case-show__swiper-dot--active': caseIndex === currentCaseIndex }"
            v-for="(caseItem, caseIndex) in businessInfoData.businessInfo.coverImageList"
            :key="caseIndex"
          ></view>
        </view>
      </view>
    </view>
    <view>
      <template v-for="(columnItem, columnIndex) in packageColumnList">
        <view :key="columnIndex">
          <view class="op-m-t-lg" v-if="columnItem.columnName === '详情配置'">
            <SpaceConfigDetail :list="columnItem.businessInfoList" padding="0"></SpaceConfigDetail>
          </view>
          <view class="op-m-t-lg" v-else-if="columnItem.columnName === '多种花色可选' && toogleMore">
            <view class="package-detail__card-title--one">多/种/花/色/可/选</view>
            <view class="flower-color">
              <u-scroll-list :indicator="false">
                <view class="package-detail__tabs op-flex-xy-center op-flex-between">
                  <view
                    v-for="(colorItem, colorIndex) in columnItem.businessInfoList"
                    :key="colorIndex"
                    @click="handleClickColor(colorItem, colorIndex)"
                  >
                    <view
                      class="package-detail__tabs-item"
                      :class="{ 'package-detail__tabs-item--active': currentColorIndex === colorIndex }"
                    >
                      {{ colorItem.columnName }}
                    </view>
                  </view>
                </view>
              </u-scroll-list>
              <view
                class="op-flex-xy-center op-flex-between op-flex-wrap"
                v-if="columnItem.businessInfoList[currentColorIndex].businessInfoList[0].extractedInfoList.length"
              >
                <view
                  class="flower-color__children-item"
                  v-for="(colorCItem, colorCIndex) in columnItem.businessInfoList[currentColorIndex].businessInfoList[0].extractedInfoList"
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
                      v-if="(selectedBusinessIdsData['xichu_menbanhuase'] || []).includes(colorCItem.businessId)"
                    >
                      <view class="package-detail__selected-icon">
                        <sl-icon name="case-xuanze" color="#fff" size="20" bold></sl-icon>
                      </view>
                    </view>
                  </view>
                  <view class="package-detail__item-sku-name">
                    {{ colorCItem.businessInfo.skuName }}
                  </view>
                  <view class="package-detail__item-btn-add op-flex-xy-center" @click="handleClickAddItem(colorCItem, columnIndex)">
                    <view class="package-detail__item-btn-bg">
                      <sl-icon
                        v-if="(selectedBusinessIdsData['xichu_menbanhuase'] || []).includes(colorCItem.businessId)"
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
                  v-for="otherItem in 4 - (columnItem.businessInfoList[currentColorIndex].businessInfoList.length % 4 || 4)"
                  :key="otherItem"
                ></view>
              </view>
            </view>
          </view>
          <view class="op-m-t-lg" v-else-if="columnItem.columnName === '厨电配置' && toogleMore">
            <view class="package-detail__card-title--one">厨/电/配/置</view>
            <view class="op-m-t-lg kitchen-electric">
              <view
                class="border-interval"
                v-for="(kitchenElectricItem, kitchenElectricIndex) in columnItem.businessInfoList"
                :key="kitchenElectricIndex"
              >
                <ProductsItem :productsData="kitchenElectricItem" border="none"></ProductsItem>
              </view>
            </view>
          </view>
        </view>
      </template>
    </view>

    <view class="products-item__tips op-flex-xy-center op-p-t-lg" @click="handleToogleMore()">
      <view style="margin-right: 5rpx">{{ toogleMore ? '收起' : '查看' }}套餐详情</view>
      <u-icon :name="toogleMore ? 'arrow-up' : 'arrow-down'" color="#D99148" size="13"></u-icon>
    </view>

    <CasePopup ref="casePopupRef"></CasePopup>
  </view>
</template>

<script>
import { handlePath, getArrayToObject, isJSON } from '@/utils/tools'
import { removeData } from '@/pages-price-package/static/config'

// 套餐空间详情
import SpaceConfigDetail from '@/pages-price-package/cupboard/package-detail/components/package-standard/space-config-detail'
// 套餐-产品组件V1
import ProductsItem from '@/pages-price-package/cupboard/package-detail/components/products-item'
// 案例弹窗
import CasePopup from '@/pages-price-package/cupboard/package-detail/components/case-popup'

export default {
  components: { SpaceConfigDetail, ProductsItem, CasePopup },
  props: {
    // 套餐详情
    packageData: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 已选数据格式处理
    getSelectedBusinessIdsData: {
      type: Function,
      default: () => {}
    },
    // 当前套餐已选择数据 编辑场景
    snapshotJson: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 添加指定数据
    addData: {
      type: Function,
      default: () => {}
    }
  },
  data() {
    return {
      loading: false,
      // 展示更多数据
      toogleMore: false,
      // 案例swiper当前激活项
      currentCaseIndex: 0,
      // 花色当前激活项
      currentColorIndex: 0,
      // 厨电百货配置项 数组下标对应第一层结构的下标，数组的值表示子级结构的下标
      kitchenElectricConfig: [0, 0, 0],
      // 已选数据 唯一类型map数据
      selectedData: {}
    }
  },
  computed: {
    businessInfoData() {
      return this.packageData?.businessInfoList[0]
    },
    // 套餐配置栏目
    packageColumnList() {
      return this.businessInfoData?.businessInfo?.packageColumnGroupList[0]?.packageColumnList || []
    },
    // 已选数据 唯一类型 businessIds map数据
    selectedBusinessIdsData() {
      return this.getSelectedBusinessIdsData(this.selectedData)
    }
  },
  watch: {
    snapshotJson: {
      immediate: true,
      deep: true,
      handler: async function (value) {
        if (value) {
          const _snapshotJson = isJSON(value[this.packageData.id]) ? JSON.parse(value[this.packageData.id]) : {}
          if (_snapshotJson) {
            this.selectedData = _snapshotJson || {}
          }
        }
      }
    }
  },
  methods: {
    // 处理路径
    handlePath(path, size = 1024) {
      // let pro = false
      // if (this.options.businessType === 'DESIGN_CASE' || this.options.businessType === 'TEMPLATE_CASE') {
      //   pro = true
      // }
      return handlePath(path, size)
    },
    // 轮播切换事件
    caseSwiperChange(event) {
      this.currentCaseIndex = event.detail.current
    },
    // 点击切换花色类型
    handleClickColor(colorItem, colorIndex) {
      this.currentColorIndex = colorIndex
    },
    // 点击花色弹出案例组件
    handleClickColorData(colorItem) {
      this.$refs.casePopupRef.show(colorItem)
    },
    // 查看更多数据
    handleToogleMore() {
      this.toogleMore = !this.toogleMore
    },
    // 点击添加数据
    handleClickAddItem(item, columnIndex) {
      const _item = this.$deepClone(item)
      // 当前产品对应的唯一类型
      const uniqueType = 'xichu_menbanhuase'
      // 从上到下的完整链路ID 例如[门板升级,尊享版,超晶板C级,宣纸白]
      let ids = []
      const oneItem = this.packageColumnList[columnIndex]
      const twoItem = oneItem.businessInfoList[this.currentColorIndex]
      ids = [oneItem.id, twoItem.id, item.id]
      _item.ids = ids
      _item.uniqueType = uniqueType
      // 当前产品所属的栏目ID
      _item.columnId = _item.packageColumnId

      // 判断是否已选 再次点击则删除
      const isSelected = (this.selectedBusinessIdsData[uniqueType] || []).includes(item.businessId)
      if (isSelected) {
        this.selectedData = removeData(this.selectedData, _item)
      } else {
        this.selectedData = this.addData(this.selectedData, _item)
      }
      const detailList = getArrayToObject(this.selectedData)
      if (!detailList.length) {
        this.$emit('setSpacePackageData', {
          packageData: this.packageData,
          spacePackageData: {}
        })
      }
      const spacePackageData = {}
      spacePackageData[this.businessInfoData.businessId] = {
        businessId: this.businessInfoData.businessId,
        businessType: 'plan',
        packagesPlanInfo: {
          packageId: this.businessInfoData.businessId,
          detailList: detailList
        },
        columnId: this.businessInfoData.packageColumnId
      }
      this.$emit('setSpacePackageData', {
        packageData: this.packageData,
        spacePackageData,
        snapshotJson: JSON.stringify(this.selectedData)
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.pages-price-package__xichu-package {
  .case-show {
    .case-show__content {
      position: relative;
      background-color: #ffffff;
      border-radius: 16rpx;
    }
    .case-show__swiper-dots {
      position: absolute;
      bottom: 60rpx;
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
      width: calc((100% - 56rpx) / 4);
      margin-bottom: 16rpx;
    }
  }
  .kitchen-electric {
    background: #fff;
    border-radius: 8rpx;
    border: 1px solid #e7e7e7;
    .border-interval {
      border-bottom: 1rpx solid #e7e7e7;
      &:last-child {
        border-bottom: none;
      }
    }
  }

  .products-item__tips {
    text-align: center;
    font-size: 28rpx;
    font-weight: 400;
    color: #e08656;
  }
}
</style>
