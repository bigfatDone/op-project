<template>
  <view class="package-detail__quality-upgrade package-detail__card op-m-t-50 op-p-x-lg">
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
        <view class="package-detail__head-title">品质升级</view>
      </view>
    </view>
    <view class="quality-upgrade__content" v-if="qualityUpgradeList.length">
      <view>
        <u-scroll-list :indicator="false">
          <view class="one__tabs op-flex-xy-center op-flex-between">
            <view v-for="(oneItem, oneIndex) in qualityUpgradeList" :key="oneIndex" @click="handleClickOne(oneItem, oneIndex)">
              <view class="one__tabs-item" :class="{ 'one__tabs-item--active': oneIndex === qualityUpgradeConfig[0] }">
                {{ oneItem.columnName }}
              </view>
            </view>
          </view>
        </u-scroll-list>

        <template v-if="qualityUpgradeList[qualityUpgradeConfig[0]].columnName !== '电器百货升级'">
          <!-- <u-scroll-list :indicator="false"> -->
          <view class="two__tabs op-flex-y-center op-flex-between op-flex-wrap">
            <view
              v-for="(twoItem, twoIndex) in qualityUpgradeList[qualityUpgradeConfig[0]].businessInfoList"
              :key="twoIndex"
              @click="handleClickTwo(twoItem, twoIndex)"
              class="two__tabs-item"
              :class="{ 'two__tabs-item--active': twoIndex === qualityUpgradeConfig[1] }"
            >
              {{ twoItem.columnName }}
              <view class="package-detail__yiwen" @click.stop="togglePrice(twoIndex, !twoItem.showPrice)">
                <sl-icon name="yiwen" color="#60301C" size="12"></sl-icon>
              </view>
              <view v-if="twoItem.showPrice" class="package-detail__yiwen-price" @click.stop="togglePrice(twoIndex, false)">
                +{{ twoItem.businessInfoList[0].businessInfo.price }}
              </view>
            </view>
            <!-- 用来占位的 -->
            <view
              class="two__tabs-item flex-item-hide"
              v-for="otherItem in 3 - (qualityUpgradeList[qualityUpgradeConfig[0]].businessInfoList.length % 3 || 3)"
              :key="otherItem"
            ></view>
          </view>
          <!-- </u-scroll-list> -->

          <view class="three__tabs" v-if="qualityUpgradeCurrentData.length">
            <view class="three__tabs-item" v-for="(threeItem, threeIndex) in qualityUpgradeCurrentData" :key="threeIndex">
              <view class="three__tabs-item-head">
                <view class="three__tabs-item-name">{{ threeItem.businessInfo.packageName }}</view>
              </view>
              <view
                class="superiority__content op-flex-y-center op-flex-items-stretch"
                v-if="
                  threeItem.show &&
                  threeItem.extractedDescribeList.length &&
                  threeItem.extractedDescribeList[0].businessInfo &&
                  threeItem.extractedDescribeList[0].businessInfo.configValue
                "
              >
                <view class="superiority__title">产品优势</view>
                <view class="op-flex-1 op-flex-x-center op-flex-column">
                  <view
                    class="superiority__table"
                    v-for="(superiorityItem, superiorityIndex) in getDescriptionList(
                      threeItem.extractedDescribeList[0].businessInfo.configValue
                    )"
                    :key="superiorityIndex"
                  >
                    <view class="superiority__table-item">
                      <view class="superiority__table-item-value">{{ superiorityItem }}</view>
                    </view>
                  </view>
                </view>
              </view>
              <view class="three__tabs-item-jinkoutaimian" v-if="threeItem.businessInfo.packageName === '进口台面'">
                以门店实际进口台面为准
              </view>
              <view v-else>
                <view class="four__tabs op-flex-xy-center op-flex-between op-flex-wrap" v-if="threeItem.show">
                  <view class="four__tabs-item" v-for="(fourItem, fourIndex) in threeItem.extractedInfoList" :key="fourIndex">
                    <view class="op-flex op-flex-end package-detail__selected-box" @click="handleClickItem(fourItem)">
                      <sl-image-custom
                        :lazyLoad="true"
                        :src="handlePath(fourItem.businessInfo.coverImg, 100)"
                        width="140rpx"
                        height="140rpx"
                        radius="8rpx"
                      ></sl-image-custom>

                      <view
                        class="package-detail__selected op-flex op-flex-end op-flex-items-end"
                        v-if="
                          (selectedBusinessIdsData[getUniqueType(qualityUpgradeList[qualityUpgradeConfig[0]])] || []).includes(
                            fourItem.businessId
                          )
                        "
                      >
                        <view class="package-detail__selected-icon">
                          <sl-icon name="case-xuanze" color="#fff" size="20" bold></sl-icon>
                        </view>
                      </view>
                    </view>
                    <view class="package-detail__item-sku-name op-nowrap">
                      {{ fourItem.businessInfo.skuName }}
                    </view>
                    <view class="package-detail__item-btn-add op-flex-xy-center" @click="handleClickAddItem(fourItem)">
                      <view class="package-detail__item-btn-bg">
                        <sl-icon
                          v-if="
                            (selectedBusinessIdsData[getUniqueType(qualityUpgradeList[qualityUpgradeConfig[0]])] || []).includes(
                              fourItem.businessId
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
                  <!-- 用来占位的 -->
                  <view
                    class="four__tabs-item flex-item-hide"
                    v-for="otherItem in 4 - (threeItem.extractedInfoList.length % 4 || 4)"
                    :key="otherItem"
                  ></view>
                </view>
                <view class="three__tabs-toggle op-flex-xy-center" @click="handleToggle(threeIndex, fourIndex)">
                  <view class="three__tabs-toggle-title">{{ threeItem.show ? '收起' : '展开' }}花色</view>
                  <u-icon :name="threeItem.show ? 'arrow-up' : 'arrow-down'" color="#D99148" size="13"></u-icon>
                </view>
              </view>
            </view>
          </view>
        </template>

        <!-- 电器百货升级 多一层 -->
        <template v-else>
          <view
            v-for="(kitchenElectricItem, kitchenElectricIndex) in qualityUpgradeList[qualityUpgradeConfig[0]].businessInfoList"
            :key="kitchenElectricIndex"
          >
            <view class="two__group-item-title" :style="{ paddingTop: kitchenElectricIndex === 0 ? 0 : '24rpx' }">
              {{ kitchenElectricItem.columnName }}
            </view>
            <u-scroll-list :indicator="false">
              <view class="chudian__tabs op-flex-y-center">
                <view
                  v-for="(patternItem, patternIndex) in kitchenElectricItem.businessInfoList"
                  :key="patternIndex"
                  @click="handleClickPattern(kitchenElectricIndex, patternIndex)"
                  class="chudian__tabs-item"
                  :class="{ 'chudian__tabs-item--active': patternIndex === kitchenElectricConfig[kitchenElectricIndex] }"
                >
                  {{ patternItem.columnName }}
                </view>
              </view>
            </u-scroll-list>

            <view class="three__tabs">
              <PackageProductsItem
                :packageProductsData="handleProductFormat(kitchenElectricItem, kitchenElectricIndex)"
                :showPrice="true"
                bgColor="transparent"
                padding="0"
                :active="
                  (selectedBusinessIdsData[getUniqueType(qualityUpgradeList[qualityUpgradeConfig[0]])] || []).includes(
                    handleProductFormat(kitchenElectricItem, kitchenElectricIndex).businessId
                  )
                "
              >
                <view slot="addBtn">
                  <view
                    class="package-detail__item-btn-add op-flex-xy-center"
                    @click="handleClickAddItem(handleProductFormat(kitchenElectricItem, kitchenElectricIndex), kitchenElectricIndex)"
                  >
                    <view class="package-detail__item-btn-bg">
                      <sl-icon
                        v-if="
                          (selectedBusinessIdsData[getUniqueType(qualityUpgradeList[qualityUpgradeConfig[0]])] || []).includes(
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
            </view>
          </view>
        </template>
      </view>
    </view>
  </view>
</template>

<script>
import { imageConfig, getDescriptionList } from '@/pages-price-package/static/config'
import { handlePathV2, getObjectFindKey, getArrayToObject } from '@/utils/tools'
import { Modal } from '@/utils/dialog'

// 套餐-产品组合组件
import PackageProductsItem from '@/pages-price-package/cupboard/package-detail/components/package-products-item'

export default {
  components: { PackageProductsItem },
  props: {
    // 栏目配置
    packageColumnList: {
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
      imageConfig,
      getDescriptionList,
      qualityUpgradeList: [],
      // 品质升级配置项 数组的值表示子级结构的下标 [第一级下标, 第二级下标, 第三级下标, 第四级下标]
      qualityUpgradeConfig: [0, 0, 0, 0],
      // 厨电百货配置项 数组下标对应第一层结构的下标，数组的值表示子级结构的下标
      kitchenElectricConfig: [0, 0, 0],
      // 当前展示的版本
      qualityUpgradeCurrentData: {},
      showPriceTimer: {}
    }
  },
  mounted() {
    const handleData = (data) => {
      return (data || []).reduce((prev, next, index) => {
        const businessInfoList = next.businessInfoList
        const _next = this.$deepClone(next)
        if (_next.businessType === 'package') {
          _next.show = index === 0
        }
        _next.businessInfoList = handleData(businessInfoList)
        prev.push(_next)
        return prev
      }, [])
    }
    this.qualityUpgradeList = handleData(this.packageColumnList)
    this.getCurrentData({ oneIndex: 0, twoIndex: 0, timer: 0 })
  },
  methods: {
    // 处理路径
    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    // 把最后一层数据提取出来
    getCurrentData(options = { oneIndex: 0, twoIndex: 0, timer: 100 }) {
      const { oneIndex, twoIndex, timer } = options
      setTimeout(() => {
        this.qualityUpgradeCurrentData = this.qualityUpgradeList[oneIndex].businessInfoList[twoIndex].businessInfoList
      }, timer)
    },
    // 把当前数据设置到原始数据
    setQualityUpgradeList(data) {
      const oneIndex = this.qualityUpgradeConfig[0]
      const twoIndex = this.qualityUpgradeConfig[1]
      this.qualityUpgradeList[oneIndex].businessInfoList[twoIndex].businessInfoList = data
    },
    // 品质升级第一层切换
    handleClickOne(item, index) {
      if (this.qualityUpgradeConfig[0] === index) {
        return
      }
      this.qualityUpgradeCurrentData = []
      this.qualityUpgradeConfig = [index, 0, 0, 0]
      const oneIndex = this.qualityUpgradeConfig[0]
      const twoIndex = this.qualityUpgradeConfig[1]

      // 电器百货走独立的渲染逻辑
      if (item.columnName !== '电器百货升级') {
        this.getCurrentData({ oneIndex, twoIndex })
      }
    },
    // 品质升级第二层切换
    handleClickTwo(item, index) {
      if (this.qualityUpgradeConfig[1] === index) {
        return
      }
      this.qualityUpgradeCurrentData = []
      const qualityUpgradeConfig = this.$deepClone(this.qualityUpgradeConfig)
      this.qualityUpgradeConfig = [qualityUpgradeConfig[0], index, 0, 0]
      const oneIndex = this.qualityUpgradeConfig[0]
      const twoIndex = this.qualityUpgradeConfig[1]
      this.getCurrentData({ oneIndex, twoIndex })
    },
    // 处理数据格式
    handleProductFormat(dataInfo, dataIndex) {
      const _businessInfoList = dataInfo?.businessInfoList[this.kitchenElectricConfig[dataIndex]]?.businessInfoList[0] || {}
      return _businessInfoList
    },
    // 切换电器百货款式
    handleClickPattern(parentIndex, patternIndex) {
      if (this.kitchenElectricConfig[parentIndex] === patternIndex) {
        return
      }
      const kitchenElectricConfig = this.$deepClone(this.kitchenElectricConfig)
      kitchenElectricConfig[parentIndex] = patternIndex
      this.kitchenElectricConfig = kitchenElectricConfig
    },
    // 获取唯一类型
    // 根据可识别的最外层ID判断
    // 数据结构很乱 没有统一的判断格式
    getUniqueType(item) {
      let uniqueType = ''
      if (item.id === '7233878387998066570') {
        uniqueType = 'menbanhuase'
      } else if (item.id === '7233878387998066571') {
        uniqueType = 'taimianhuase'
      } else if (item.id === '7233878387998066572') {
        uniqueType = 'kitchenElectric'
      }
      return uniqueType
    },
    // 点击产品模块 判断是否弹出案例popup
    handleClickItem(currentItem) {
      const oneItem = this.qualityUpgradeList[this.qualityUpgradeConfig[0]]
      if (oneItem?.columnName === '门板升级' || oneItem?.columnName === '台面升级') {
        this.$emit('showCasePopup', currentItem)
      }
    },
    // 点击添加数据
    async handleClickAddItem(currentItem, kitchenElectricIndex) {
      const oneItem = this.qualityUpgradeList[this.qualityUpgradeConfig[0]]
      let twoItem = oneItem.businessInfoList[this.qualityUpgradeConfig[1]]
      let threeItem = twoItem.businessInfoList[this.qualityUpgradeConfig[2]]
      // 从上到下的完整链路ID 例如[门板升级,尊享版,超晶板C级,宣纸白]
      const ids = [oneItem.id, twoItem.id, threeItem.id, currentItem.id]
      const uniqueType = this.getUniqueType(oneItem)
      const _item = this.$deepClone(currentItem)
      // 当前产品对应的唯一类型
      _item.uniqueType = uniqueType
      // 当前产品所属的栏目ID
      _item.columnId = _item.packageColumnId
      // 当前产品所属的栏目ID
      _item.ids = ids
      console.log('升级 ids', ids)

      // 厨电百货
      if (uniqueType === 'kitchenElectric') {
        twoItem = oneItem.businessInfoList[kitchenElectricIndex]
        threeItem = twoItem.businessInfoList[this.kitchenElectricConfig[kitchenElectricIndex]]
        _item.ids = [oneItem.id, twoItem.id, threeItem.id, currentItem.id]
      }

      // 判断是否已选 再次点击则删除
      const isSelected = (this.selectedBusinessIdsData[uniqueType] || []).includes(_item.businessId)
      if (isSelected) {
        this.$emit('handleRemoveData', _item)
        return
      }

      let ruleResult = null
      // 检查橱柜互斥规则
      if (uniqueType === 'kitchenElectric') {
        ruleResult = await this.ruleDetection(_item.ids[1])
      }
      // 检查花色互斥规则
      if (uniqueType === 'menbanhuase' || uniqueType === 'taimianhuase') {
        ruleResult = await this.ruleDetection(_item.ids[0])
      }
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
          '7233878387998066570': {
            id: '7233878387998066494',
            message: '套餐标配中已选门板花色，是否替换?'
          },
          // 台面花色
          '7233878387998066571': {
            id: '7233878387998066500',
            message: '套餐标配中已选台面花色，是否替换?'
          },
          // 水槽升级
          '7233878387998066730': {
            id: '7233878387998066546',
            message: '套餐标配中已选水槽，是否替换?'
          },
          // 拉篮升级
          '7233878387998066739': {
            id: '7233878387998066556',
            message: '套餐标配中已选拉篮，是否替换?'
          },
          // 烟灶升级
          '7233878387998066753': {
            id: '7233878387998066530',
            message: '套餐标配中已选烟灶，是否替换?'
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
    // 切换产品展示隐藏
    handleToggle(threeIndex, fourIndex) {
      this.qualityUpgradeCurrentData[threeIndex].show = !this.qualityUpgradeCurrentData[threeIndex].show
      this.setQualityUpgradeList(this.qualityUpgradeCurrentData)
    },
    // 切换版本价格展示隐藏
    togglePrice(index, value) {
      const _qualityUpgradeList = this.$deepClone(this.qualityUpgradeList)
      _qualityUpgradeList[this.qualityUpgradeConfig[0]].businessInfoList[index].showPrice = value
      this.qualityUpgradeList = _qualityUpgradeList
      if (this.showPriceTimer[index]) {
        clearTimeout(this.showPriceTimer[index])
      }
      this.showPriceTimer[index] = setTimeout(() => {
        const _qualityUpgradeList = this.$deepClone(this.qualityUpgradeList)
        _qualityUpgradeList[this.qualityUpgradeConfig[0]].businessInfoList[index].showPrice = false
        this.qualityUpgradeList = _qualityUpgradeList
      }, 3000)
    }
  }
}
</script>
<style lang="scss" scoped>
.package-detail__quality-upgrade {
  position: relative;
  min-height: 200rpx;
  .quality-upgrade__head {
    position: absolute;
    top: -20rpx;
    left: 0;
    right: 0;

    .quality-upgrade__head-bg {
      position: relative;
    }
    .quality-upgrade__head-title {
      font-size: 36rpx;
      font-weight: 600;
      color: #301b12;
      position: absolute;
      line-height: 1;
    }
  }
  .quality-upgrade__content {
    padding-top: 80rpx;
  }
  .one__tabs {
    position: relative;
    min-width: 100%;
    border-bottom: 1px solid #eeeeee;

    .one__tabs-item {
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
  .two__group-item-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #6a6056;
    text-align: center;
    padding: 24rpx 0;
  }
  .two__tabs {
    width: 100%;
    .two__tabs-item {
      position: relative;
      width: calc((100% - 40rpx) / 3);
      padding: 20rpx 0;
      border-radius: 4px;
      font-size: 24rpx;
      font-weight: 400;
      background: #eeeeee;
      color: #6a6056;
      text-align: center;
      line-height: 1;
      margin-bottom: 20rpx;
      &--active {
        background: #fdd4bd;
        color: #ce5e20;
      }
    }
  }
  .chudian__tabs {
    width: 100%;
    .chudian__tabs-item {
      position: relative;
      min-width: 160rpx;
      padding: 20rpx 0;
      border-radius: 4px;
      font-size: 24rpx;
      font-weight: 400;
      background: #eeeeee;
      color: #6a6056;
      text-align: center;
      line-height: 1;
      margin-right: 20rpx;
      &--active {
        background: #fdd4bd;
        color: #ce5e20;
      }
    }
  }
  .three__tabs-item {
    background: #f1efef;
    border-radius: 12px;
    margin-top: 24rpx;
    &:first-child {
      margin-top: 0;
    }
    .three__tabs-item-head {
      padding: 20rpx 120rpx;
    }
    .three__tabs-item-name {
      background: #d7d4d4;
      border-radius: 40rpx 0 70rpx 0;
      font-size: 28rpx;
      font-weight: 500;
      color: #ffffff;
      padding: 20rpx 50rpx;
      position: relative;
      text-align: center;
      z-index: 1;
      &::before {
        content: '';
        background: #e08656;
        border-radius: 40rpx 0 70rpx 0;
        position: absolute;
        top: 0;
        right: 9rpx;
        left: 0;
        bottom: 0;
        z-index: -1;
      }
    }
    .three__tabs-item-jinkoutaimian {
      height: 200rpx;
      font-size: 24rpx;
      font-weight: 400;
      color: #6a6056;
      line-height: 200rpx;
      text-align: center;
    }
    .three__tabs-toggle {
      font-size: 24rpx;
      font-weight: 400;
      color: #d99148;
      text-align: center;
      padding: 24rpx 0 30rpx;
    }
    .three__tabs-toggle-title {
      margin-right: 5rpx;
    }
  }
  .four__tabs {
    padding: 20rpx 20rpx 0;
    .four__tabs-item--two {
      width: calc((100% - 24rpx) / 2);
      margin-top: 24rpx;
      position: relative;
      background-color: #fff;
    }
    .four__tabs-item {
      width: calc((100% - 60rpx) / 4);
      margin-top: 24rpx;
      position: relative;
    }
  }
  .superiority__content {
    margin: 0 10rpx;
    background: #f3f3f3;
    border: 1rpx solid rgba(203, 192, 182, 0.4);
    border-radius: 4rpx;
    .superiority__title {
      padding: 40rpx 10rpx;
      margin-right: 30rpx;
      width: 50rpx;
      text-align: center;
      background: #cbc0b6;
      width: 23px;
      font-size: 24rpx;
      line-height: 24rpx;
      font-weight: 600;
      color: #986a40;
    }
    .superiority__table-item {
      padding: 5rpx 0;
    }
    .superiority__table-item-name {
      width: 100rpx;
      font-size: 20rpx;
      font-weight: 600;
      color: #6a6056;
    }
    .superiority__table-item-value {
      font-size: 20rpx;
      font-weight: 400;
      color: #6a6056;
      position: relative;
      padding-left: 20rpx;
      &::after {
        content: '';
        position: absolute;
        left: 0;
        top: 10rpx;
        width: 8rpx;
        height: 8rpx;
        background: #6a6056;
        border-radius: 8rpx;
      }
    }
  }
}
</style>
