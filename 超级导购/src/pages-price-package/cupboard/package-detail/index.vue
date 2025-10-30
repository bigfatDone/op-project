<template>
  <view class="pages-price-package__cupboard-package-detail" id="cupboardPackageDetail" v-if="!loading">
    <u-sticky offset-top="0" bgColor="#6C493D">
      <u-tabs
        :current="currentTab"
        :list="packageTabs"
        :scrollable="false"
        @click="onClickTab"
        lineColor="transparent"
        :itemStyle="{
          height: '100rpx',
          padding: '0'
        }"
        :inactiveStyle="{
          color: '#DCA580',
          fontSize: '30rpx',
          fontWeight: 400
        }"
        :activeStyle="{
          color: '#E8B07E',
          fontSize: '30rpx',
          fontWeight: 600
        }"
      >
        <view slot="right" style="padding-left: 4px" @click="savePackageDetail()">
          <view class="package-detail__button--right op-flex-xy-center">
            <sl-icon name="taocan-gouwuche" color="#FFEEDE" size="27"></sl-icon>
          </view>
        </view>
      </u-tabs>
    </u-sticky>

    <view class="package-detail__my-program" @click="$jumpTo('my-program')">我的套餐方案</view>
    <view class="package-detail__advantage" @click="$jumpTo('cupboard-package-advantage')">套餐优势</view>

    <view class="package-detail__content">
      <template v-for="(item, index) in packageColumnGroupList">
        <view :key="index" :id="item.elementId" :class="[{ 'op-m-t-lg': index !== 0 }, item.elementId]">
          <!-- 套餐标配 -->
          <template v-if="item.groupId === '0'">
            <PackageStandard
              :coverImageList="packageData.coverImageList"
              :packageColumnList="item.packageColumnList"
              :selectedData="selectedData"
              :selectedBusinessIdsData="selectedBusinessIdsData"
              @handleAddData="handleAddData"
              @handleRemoveData="handleRemoveData"
              @showCasePopup="showCasePopup"
              @handleClearData="handleClearData"
            ></PackageStandard>
          </template>
          <!-- 品质升级 -->
          <template v-else-if="item.groupId === '1'">
            <QualityUpgrade
              :packageColumnList="item.packageColumnList"
              :selectedData="selectedData"
              :selectedBusinessIdsData="selectedBusinessIdsData"
              @handleAddData="handleAddData"
              @handleRemoveData="handleRemoveData"
              @showCasePopup="showCasePopup"
              @handleClearData="handleClearData"
            ></QualityUpgrade>
          </template>
          <!-- 功能增配 -->
          <template v-else-if="item.groupId === '2'">
            <FunctionConfig
              :packageColumnList="item.packageColumnList"
              :selectedData="selectedData"
              :selectedBusinessIdsData="selectedBusinessIdsData"
              @handleAddData="handleAddData"
              @handleRemoveData="handleRemoveData"
            ></FunctionConfig>
          </template>
          <!-- 空间增配 -->
          <template v-else-if="item.groupId === '3'">
            <SpaceConfig
              ref="spaceConfigRef"
              :packageColumnList="item.packageColumnList"
              :selectedBusinessIdsData="selectedBusinessIdsData"
              @handleAddData="handleAddData"
              @handleRemoveData="handleRemoveData"
            ></SpaceConfig>
          </template>
          <!-- 名品加价购 -->
          <template v-else-if="item.groupId === '4'">
            <FamousProducts
              ref="famousProductsRef"
              :packageColumnList="item.packageColumnList"
              :selectedData="selectedData"
              :selectedBusinessIdsData="selectedBusinessIdsData"
              @handleAddData="handleAddData"
              @handleRemoveData="handleRemoveData"
            ></FamousProducts>
          </template>
          <!-- 满额好礼送 -->
          <template v-else-if="item.groupId === '5'">
            <QualifiedGift
              :packageColumnList="item.packageColumnList"
              :selectedData="selectedData"
              :selectedBusinessIdsData="selectedBusinessIdsData"
              @handleAddData="handleAddData"
              @handleRemoveData="handleRemoveData"
            ></QualifiedGift>
          </template>
        </view>
      </template>

      <!-- 更多功能 -->
      <MoreFunctions></MoreFunctions>

      <view class="op-m-t-lg">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="imageConfig.yizhanshifuwu"
          bgColor="transparent"
          width="100%"
          mode="widthFix"
        ></sl-image-custom>
      </view>
    </view>
    <view class="package-detail__footer op-flex-xy-center">
      <view class="package-detail__footer-save-btn" @click="savePackageDetail">生成清单</view>
    </view>

    <CasePopup ref="casePopupRef"></CasePopup>
  </view>
</template>

<script>
import { getBoundingClientRect } from '@/utils/uniapi'
import { handleRuleData, uniqueTypeRequired, uniqueTypeConfig, removeData } from '@/pages-price-package/static/config'
import { isObject, isArray, getObjectFindKey, setValueToObject, getArrayToObject, isJSON } from '@/utils/tools'
import { mapActions } from 'vuex'
import { imageConfig } from '@/pages-price-package/static/config'
// 套餐标配
import PackageStandard from './components/package-standard'
// 品质升级
import QualityUpgrade from './components/quality-upgrade'
// 功能配置
import FunctionConfig from './components/function-config'
// 空间配置
import SpaceConfig from './components/space-config'
// 名品加价购
import FamousProducts from './components/famous-products'
// 满额好礼送
import QualifiedGift from './components/qualified-gift'
// 更多功能
import MoreFunctions from './components/more-functions'
import CasePopup from './components/case-popup'
export default {
  components: {
    PackageStandard,
    QualityUpgrade,
    FunctionConfig,
    SpaceConfig,
    FamousProducts,
    QualifiedGift,
    MoreFunctions,
    CasePopup
  },
  data() {
    return {
      imageConfig,
      // 加载状态
      loading: true,
      // 系统信息
      systemInfo: {},
      // 当前激活tab下标
      currentTab: 0,
      // 套餐ID 目前写死13800套餐，生产UAT同一个ID
      packageId: '7233878387998066180',
      // 套餐内容模块
      packageTabs: [],
      // 对应ID元素节点信息
      elementInfoList: [],
      // 防止在点击tab的时候，页面的滚动导致重复计算、抖动问题
      tabsChangeLoading: false,
      // 套餐配置详情
      packageData: {},
      // 套餐配置栏目
      packageColumnGroupList: [],
      // 已选数据 唯一类型map数据
      selectedData: {}
    }
  },
  computed: {
    // 已选数据 唯一类型 businessIds map数据
    selectedBusinessIdsData() {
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
      return getMiniData(this.selectedData, true)
    }
  },
  methods: {
    ...mapActions(['getListMenuByAccount']),
    // 获取所有元素在当前页面所处的位置信息
    getElementInfoList() {
      this.elementInfoList = []
      let elementsHeight = 0
      this.packageTabs.forEach(async (el) => {
        // 获取当前ID元素节点信息
        const _elementRect = await getBoundingClientRect(`#${el.id}`)
        // console.log('_elementRect', this.$deepClone(_elementRect))
        if (_elementRect) {
          elementsHeight += _elementRect.height
          this.elementInfoList.push({ ..._elementRect, elementsHeight, currentElementHeight: elementsHeight - _elementRect.height / 2 })
        }
      })
    },
    // 获取套餐详情(目前写死13800套餐，生产UAT同一个ID：7233878387998066180)
    async getPackageDetail() {
      this.loading = true
      this.$showLoading('套餐配置加载中')
      const { status, data } = await this.$http('pricePackage/packagesQueryDetail', { packageId: this.packageId })
      this.loading = false
      if (!status) {
        this.packageTabs = []
        this.packageColumnGroupList = []
        this.$hideLoading()
        return
      }
      const packageColumnGroupList = data?.packageColumnGroupList || []

      this.packageTabs = []
      this.packageData = data

      this.packageColumnGroupList = packageColumnGroupList.reduce((prev, next, index) => {
        prev.push({
          elementId: 'cupboard-package' + next.groupId,
          ...next
        })
        // 默认取前四个 滚动跟随的菜单
        if (index < 4) {
          this.packageTabs.push({
            id: 'cupboard-package' + next.groupId,
            name: next.groupName
          })
        }
        return prev
      }, [])

      // 设置套餐标题
      if (data?.packageName) {
        uni.setNavigationBarTitle({
          title: data.packageName
        })
      }

      this.$nextTick(async () => {
        this.$hideLoading()
        await this.getElementInfoList()
      })
    },
    // 获取方案详情
    async getCurrentUserPackageDetail(planId) {
      const { status, data } = await this.$http('pricePackage/queryPackagePlanDetailById', { planId })
      if (!status) {
        return
      }
      const snapshotJson = isJSON(data?.snapshotJson) ? JSON.parse(data.snapshotJson) : {}
      if (snapshotJson) {
        this.selectedData = snapshotJson?.selectedData || {}
        const productsData = snapshotJson?.productsData || null
        if (productsData) {
          const famousProductsRef = this.$refs.famousProductsRef && this.$refs.famousProductsRef[0]
          famousProductsRef.setProductDataList(productsData)
        }

        const spaceSnapshotJson = snapshotJson?.spaceSnapshotJson || null
        if (spaceSnapshotJson) {
          const spaceConfigRef = this.$refs.spaceConfigRef && this.$refs.spaceConfigRef[0]
          spaceConfigRef.setPackageSnapshotJson(spaceSnapshotJson)
        }
      }
    },
    // 添加数据
    handleAddData(data) {
      const uniqueType = data?.uniqueType || ''
      if (!uniqueType) {
        return
      }
      const _selectedData = this.$deepClone(this.selectedData)
      _selectedData[uniqueType] = handleRuleData(_selectedData[uniqueType], data)
      console.log('_selectedData', this.$deepClone(_selectedData))
      this.selectedData = _selectedData
    },
    // 移除数据
    handleRemoveData(data) {
      this.selectedData = removeData(this.selectedData, data)
    },
    // 根据key清除对应数据
    handleClearData(key) {
      this.selectedData = setValueToObject(this.selectedData, key, {})
    },
    // 获取唯一类型下的数据
    getUniqueTypeData(uniqueType) {
      const _selectedDataJson = JSON.stringify(this.selectedData)
      // 判断所选择的数据是否存在
      if (_selectedDataJson.indexOf(uniqueType) === -1) {
        return []
      }

      let _selectedData = this.selectedData[uniqueType]
      !_selectedData && (_selectedData = getObjectFindKey(this.selectedData, uniqueType))
      const uniqueTypeList = getArrayToObject(_selectedData) || []
      return uniqueTypeList
    },
    // 方案保存
    async savePackageDetail() {
      // 判断必填规则
      const uniqueTypeTips = uniqueTypeRequired.reduce((prev, next) => {
        const requiredList = next.split(',')
        const uniqueTypeData = requiredList.reduce((prev1, next1) => {
          prev1.push(...this.getUniqueTypeData(next1))
          return prev1
        }, [])
        if (!uniqueTypeData.length) {
          prev[next] = {
            uniqueType: next,
            uniqueTypeName: uniqueTypeConfig[next] || next,
            tips: `未选择${uniqueTypeConfig[next] || next}`
          }
        }
        return prev
      }, {})

      // 空间增配数据处理
      const spaceConfigRef = this.$refs.spaceConfigRef && this.$refs.spaceConfigRef[0]
      const spaceConfigData = spaceConfigRef.getPackageData()
      const spaceConfigDetailList = Object.keys(spaceConfigData).reduce((prev, next) => {
        const spaceConfigDetailList1 = Object.keys(spaceConfigData[next]).reduce((prev1, next1) => {
          prev1.push(spaceConfigData[next][next1])
          return prev1
        }, [])
        prev.push(...spaceConfigDetailList1)
        return prev
      }, [])

      // 弹出提示
      if (Object.keys(uniqueTypeTips).length) {
        this.$Toast(uniqueTypeTips[Object.keys(uniqueTypeTips)[0]].tips)
        return
      }

      // 名品加购完整性校验
      const famousProductsRef = this.$refs.famousProductsRef && this.$refs.famousProductsRef[0]
      const productsData = famousProductsRef.getProductDataList()
      if (!productsData.valid) {
        this.$Toast(productsData.message)
        return
      }
      const productData = productsData?.productData

      // 将产品map对象转成数组
      const detailList = getArrayToObject(this.selectedData)
      if (!detailList.length) {
        this.$Toast('未选择必填产品')
        return
      }

      // 名品加购
      if ((productData?.content || []).length) {
        detailList.push(productData)
      }

      // 空间增配
      if (spaceConfigDetailList.length) {
        detailList.push(...spaceConfigDetailList)
      }
      // 空间增配json数据
      const spaceSnapshotJson = spaceConfigRef.getPackageSnapshotJson()

      // 前端存储的json数据
      const snapshotJson = {
        selectedData: this.selectedData,
        productsData: productsData,
        spaceSnapshotJson: spaceSnapshotJson
      }

      const params = {
        packageId: this.packageId,
        detailList: detailList,
        snapshotJson: snapshotJson
      }
      const { status, data } = await this.$http('pricePackage/packagesPlanSave', params)
      if (!status) {
        return
      }
      this.$Toast('清单已生成', () => {
        this.$jumpTo({ name: 'cupboard-shopping-cart', params: { id: data } })
      })
    },
    // 点击tab模块
    onClickTab(item) {
      this.tabsChangeLoading = true
      // this.$nextTick 保证当前tabsChangeLoading 为true后执行代码
      // 避免在tabsChangeLoading变为true的时候，执行代码，监听事件还是会继续执行重新计算currenTab值
      this.$nextTick(async () => {
        this.currentTab = item.index
        const _elementRect = await getBoundingClientRect(`#${item.id}`)
        const _cupboardPackageRect = await getBoundingClientRect(`#cupboardPackageDetail`)
        const heightDifference = _elementRect.top - _cupboardPackageRect.top
        const skewY = 50 // 偏移
        const scrollTop = heightDifference > 0 ? heightDifference - skewY : heightDifference + skewY
        // if (this.currentTab > 0) {
        //   scrollTop = scrollTop - this.systemInfo.windowHeight / 2
        // }
        uni.pageScrollTo({
          scrollTop: scrollTop,
          duration: 300,
          complete: () => {
            const timer = setTimeout(() => {
              this.tabsChangeLoading = false // 关闭
              clearTimeout(timer)
            }, 500) // 解决ios和安卓、鸿蒙系统兼容性问题
          }
        })
      })
    },
    // 监听滚动条
    handleChangeScroll(data) {
      if (this.tabsChangeLoading || !this.elementInfoList.length) {
        return
      }
      // 偏移量，吸顶的tab高度
      if (data.scrollTop >= 0) {
        const _scrollTop = data.scrollTop
        this.$nextTick(() => {
          const len = this.elementInfoList.length
          let setIndex = 0
          for (let i = 0, cur, next; i < len; i++) {
            cur = this.elementInfoList[i]
            next = this.elementInfoList[i + 1] || {}
            if (_scrollTop < this.elementInfoList[0]?.top) {
              setIndex = 0
            } else if (_scrollTop >= cur?.top && _scrollTop < next?.top) {
              setIndex = i
            } else if (_scrollTop >= this.elementInfoList[len - 1]?.top) {
              setIndex = len - 1
            }
          }
          this.currentTab = setIndex
        })
      }
    },
    // 选择产品回调
    onSelectProduct(productData) {
      this.$refs.famousProductsRef && this.$refs.famousProductsRef[0].selectProduct(productData)
    },
    // 展示案例popup
    showCasePopup(data) {
      this.$refs.casePopupRef.show(data)
    }
  },
  async onLoad(query) {
    this.systemInfo = wx.getSystemInfoSync()
    await this.getPackageDetail()
    // 从我的方案 编辑进来 需要方案ID初始化
    if (query?.id) {
      this.getCurrentUserPackageDetail(query?.id)
    }
    uni.$on('ON_CUPBOARD_PRODUCT_SELECT', this.onSelectProduct)
  },
  // 监听页面滚动
  onPageScroll(data) {
    uni.$u.throttle(this.handleChangeScroll(data), 100)
  },
  onUnload() {
    uni.$off('ON_CUPBOARD_PRODUCT_SELECT')
  }
}
</script>
<style lang="scss">
page {
  background: #301b12;
}
// ===== START 橱柜套餐详情公共样式 START =====
.package-detail__module-title {
  text-align: center;
  position: relative;
  height: 62rpx;
  line-height: 62rpx;
  font-size: 32rpx;
  font-weight: 400;
  color: #dbb5a3;
  background: linear-gradient(270deg, #bb795b 30%, #ecd7cb 70%, #debbaa 100%);
  background-clip: text;
  -webkit-text-fill-color: transparent;
  &--left,
  &--right {
    position: absolute;
    content: '';
    top: 50%;
    width: 80rpx;
    height: 6rpx;
    opacity: 0.35;
    border-radius: 15rpx;
    &::after {
      position: absolute;
      content: '';
      top: -10rpx;
      left: 0;
      transform: translateY(-50%);
      width: 80rpx;
      height: 2rpx;
      opacity: 0.35;
      border-radius: 15rpx;
    }
  }
  &--left {
    left: calc(50% - 160rpx);
    background: linear-gradient(267deg, #bb795b, #38241c);
    &::after {
      background: linear-gradient(267deg, #bb795b, #38241c);
    }
  }
  &--right {
    right: calc(50% - 160rpx);
    background: linear-gradient(267deg, #38241c, #bb795b);
    &::after {
      background: linear-gradient(267deg, #38241c, #bb795b);
    }
  }
}
// card块样式
.package-detail__card {
  background: #ffffff;
  border-radius: 16rpx;
  margin-left: 24rpx;
  margin-right: 24rpx;
  padding: 24rpx;
  &-title--one {
    text-align: center;
    font-size: 30rpx;
    font-weight: 600;
    color: #ce5e20;
  }
  &-title--two {
    font-size: 30rpx;
    font-weight: 600;
    color: #ce5e20;
  }
}
// tabs父元素
.package-detail__tabs {
  padding: 24rpx 50rpx 18rpx 0;
}
// tabs默认样式 + 选中样式
.package-detail__tabs-item {
  font-size: 24rpx;
  font-weight: 400;
  color: #6a6056;
  padding: 0 10rpx;
  min-width: 120rpx;
  height: 48rpx;
  line-height: 48rpx;
  text-align: center;
  border-radius: 4rpx;
  margin-right: 12rpx;
  &--active {
    background: #fdd4be;
    color: #ce5e20;
  }
}

// 头部+标题样式
.package-detail__head {
  position: absolute;
  top: -20rpx;
  left: 0;
  right: 0;

  .package-detail__head-bg {
    position: relative;
  }
  .package-detail__head-title {
    font-size: 36rpx;
    font-weight: 600;
    color: #301b12;
    position: absolute;
    line-height: 1;
  }
}
// sku模块名称
.package-detail__item-sku-name {
  font-size: 24rpx;
  font-weight: 400;
  color: #6a6056;
  text-align: center;
  padding-top: 16rpx;
}
// 右上角添加按钮样式
.package-detail__item-btn-add {
  position: absolute;
  right: -31rpx;
  top: -31rpx;
  padding: 15rpx;
  z-index: 1;
}
.package-detail__item-btn-bg {
  width: 36rpx;
  height: 36rpx;
  border-radius: 99rpx;
  background-color: #fff;
}
.package-detail__upgrade-price {
  height: 50rpx;
  background: #c25141;
  border-radius: 0 0 25rpx 25rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #ffffff;
  text-align: center;
  line-height: 50rpx;
  padding: 0 60rpx;
  position: absolute;
  top: 0;
  left: 50%;
  transform: translate(-50%);
  &.weiyu {
    font-size: 24rpx;
  }
}
.package-detail__yiwen {
  position: absolute;
  top: 10rpx;
  right: 10rpx;
}
.package-detail__yiwen-price {
  position: absolute;
  top: 35rpx;
  right: -30rpx;
  width: 100rpx;
  height: 25rpx;
  line-height: 25rpx;
  text-align: center;
  color: #ce5e20;
  font-size: 20rpx;
  border-radius: 999rpx;
  border: 1px solid #ce5e20;
  z-index: 10;
  background-color: #fff;
}
// 占位处理样式
.flex-item-hide {
  background: transparent !important;
  border: none !important;
}
// 选中状态样式
.package-detail__selected-box {
  position: relative;
}
.package-detail__selected {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 70rpx;
  height: 70rpx;
  &::after {
    content: '';
    position: absolute;
    right: 0;
    bottom: 0;
    width: 0;
    height: 0;
    border-top: 70rpx solid transparent;
    border-right: 70rpx solid #6dda4b;
    z-index: 1;
  }
  .package-detail__selected-icon {
    position: absolute;
    z-index: 2;
    right: 0;
    bottom: 0;
  }
}
// ===== END 橱柜套餐详情公共样式 END =====
</style>
<style lang="scss" scoped>
.pages-price-package__cupboard-package-detail {
  padding-bottom: 120rpx;
  /deep/ .u-sticky__content {
    border-bottom: 1px solid #84472e;
  }
  .package-detail__my-program {
    background: #9c202c;
    box-shadow: 0 6rpx 8rpx 0 rgba(124, 124, 124, 0.35);
    border-radius: 35rpx;
    font-size: 28rpx;
    font-weight: 400;
    color: #ffffff;
    line-height: 1;
    padding: 20rpx 24rpx 20rpx 48rpx;
    position: absolute;
    left: -24rpx;
    top: 150rpx;
    z-index: 9;
  }
  .package-detail__advantage {
    background: #ffffff;
    border-radius: 0 0 0 30rpx;
    font-size: 28rpx;
    font-weight: 500;
    color: #9c202c;
    line-height: 1;
    padding: 16rpx 16rpx 16rpx 24rpx;
    position: absolute;
    right: 0;
    top: 100rpx;
    z-index: 9;
  }
  .package-detail__button--right {
    width: 100rpx;
    height: 100rpx;
    background-color: #7f4d39;
  }
  .package-detail__content {
    padding: 0 0 48rpx;
  }
  .package-detail__footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 148rpx;
    background: #ffffff;
    z-index: 99;
    .package-detail__footer-save-btn {
      width: 540rpx;
      background: #e89365;
      color: #fff;
      border-radius: 999rpx;
      font-size: 36rpx;
      font-weight: 600;
      line-height: 1;
      padding: 23rpx 0;
      text-align: center;
    }
  }
}
</style>
