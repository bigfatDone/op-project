<template>
  <view class="pages-price-package__weiyu-package">
    <view class="package-config__tabs op-p-y-lg op-flex-xy-center op-flex-between op-flex-wrap">
      <view
        v-for="(packageItem, packageIndex) in businessInfoList"
        :key="packageIndex"
        class="package-config__tabs-item"
        :class="{ 'package-config__tabs-item--active': currentPackageIndex === packageIndex }"
        @click="handleClickPackage(packageIndex)"
      >
        {{ packageItem.businessInfo.packageName }}
      </view>
      <!-- 用来占位的 -->
      <view
        class="package-config__tabs-item flex-item-hide"
        v-for="otherItem in 3 - (businessInfoList.length % 3 || 3)"
        :key="otherItem"
      ></view>
    </view>

    <view class="weiyu-package__content">
      <view class="package-detail__item-btn-add op-flex-xy-center" @click="handleAddPackage()">
        <view class="package-detail__item-btn-bg">
          <sl-icon
            v-if="standardMapData[currentPackageInfo.id] && standardMapData[currentPackageInfo.id].isSelect"
            name="jian"
            color="red"
            size="18"
          ></sl-icon>
          <sl-icon v-else name="jia" color="#ff8845" size="18"></sl-icon>
        </view>
      </view>

      <view class="package-detail__selected-box">
        <sl-image-custom
          :lazyLoad="true"
          :src="handlePath(currentBusinessInfo.coverImageList[0].path, 1024)"
          width="100%"
          mode="widthFix"
          radius="8rpx"
        ></sl-image-custom>

        <view
          class="package-detail__selected op-flex op-flex-end op-flex-items-end"
          v-if="standardMapData[currentPackageInfo.id] && standardMapData[currentPackageInfo.id].isSelect"
        >
          <view class="package-detail__selected-icon">
            <sl-icon name="case-xuanze" color="#fff" size="20" bold></sl-icon>
          </view>
        </view>
      </view>

      <view class="op-p-t-lg">
        <SpaceConfigDetail :list="businessInfoList[currentPackageIndex].extractedDescribeList" padding="0"></SpaceConfigDetail>
      </view>

      <view v-if="toogleMore">
        <view v-for="(item, index) in packageColumnGroupList" :key="index">
          <view v-if="item.groupName === '套餐标配'">
            <view class="package-detail__card-title--one op-m-y-lg">套/餐/标/配</view>
            <view v-for="(columnItem, columnIndex) in item.packageColumnList" :key="columnIndex">
              <view class="weiyu-package__column" v-if="columnItem.columnName === '浴室柜'">
                <view class="weiyu-package__column-title">浴室柜</view>
                <view>
                  <view
                    class="weiyu-package__column-item--yushigui"
                    v-for="(columnCItem, columnCIndex) in columnItem.businessInfoList"
                    :key="columnCIndex"
                  >
                    <ProductsItem :productsData="columnCItem"></ProductsItem>
                  </view>
                </view>
              </view>
              <view class="weiyu-package__column op-m-t-lg" v-else-if="columnItem.columnName === '套包1'">
                <view class="weiyu-package__column-title">套包1</view>
                <PackageProductsItemWeiYu
                  :packageProductsData="columnItem.businessInfoList[0]"
                  :showPrice="false"
                  padding="0"
                ></PackageProductsItemWeiYu>
              </view>
            </view>
          </view>
          <view class="op-m-y-lg" v-else-if="item.groupName === '品质升级'">
            <view class="package-detail__card-title--one op-m-y-lg">套/餐/升/级</view>
            <view
              :class="{ 'op-m-b-lg': columnIndex !== item.packageColumnList.lnegth - 1 }"
              v-for="(columnItem, columnIndex) in item.packageColumnList"
              :key="columnIndex"
            >
              <PackageProductsItemWeiYu
                :packageProductsData="columnItem.businessInfoList[0]"
                :active="
                  (selectedBusinessIdsData[getUniqueType(columnItem.businessInfoList[0].businessInfo)] || []).includes(
                    columnItem.businessInfoList[0].businessId
                  )
                "
              >
                <view slot="addBtn">
                  <view
                    class="package-detail__item-btn-add op-flex-xy-center"
                    @click="handleClickAddItem(columnItem.businessInfoList[0], getUniqueType(columnItem.businessInfoList[0].businessInfo))"
                  >
                    <view class="package-detail__item-btn-bg">
                      <sl-icon
                        v-if="
                          (selectedBusinessIdsData[getUniqueType(columnItem.businessInfoList[0].businessInfo)] || []).includes(
                            columnItem.businessInfoList[0].businessId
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
              </PackageProductsItemWeiYu>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="products-item__tips op-flex-xy-center op-p-t-lg" @click="handleToogleMore()">
      <view style="margin-right: 5rpx">{{ toogleMore ? '收起' : '查看' }}套餐详情</view>
      <u-icon :name="toogleMore ? 'arrow-up' : 'arrow-down'" color="#D99148" size="13"></u-icon>
    </view>
  </view>
</template>

<script>
import { handlePath, getArrayToObject, getObjectFindKey, isJSON } from '@/utils/tools'
import { removeData } from '@/pages-price-package/static/config'
import { Modal } from '@/utils/dialog'

// 套餐空间详情
import SpaceConfigDetail from '@/pages-price-package/cupboard/package-detail/components/package-standard/space-config-detail'
// 套餐-产品组件V1
import ProductsItem from '@/pages-price-package/cupboard/package-detail/components/products-item'
// 套餐-纯产品组合组件
import PackageProductsItemWeiYu from '@/pages-price-package/cupboard/package-detail/components/package-products-item-weiyu'

export default {
  components: { SpaceConfigDetail, ProductsItem, PackageProductsItemWeiYu },
  props: {
    // 套餐详情
    packageData: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 套餐配置栏目
    businessInfoList: {
      type: Array,
      default: () => []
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
      // 当前激活项
      currentPackageIndex: 0,
      // 空间标配数据 表示当前空间一选择
      standardMapData: {},
      // 已选数据 唯一类型map数据
      selectedData: {}
    }
  },
  computed: {
    // 当前激活套餐详细属性
    currentPackageInfo() {
      return this.businessInfoList[this.currentPackageIndex] || {}
    },
    // 当前激活套餐 businessInfo 属性
    currentBusinessInfo() {
      return this.businessInfoList[this.currentPackageIndex]?.businessInfo || {}
    },
    // 当前激活套餐 配置栏目
    packageColumnGroupList() {
      return this.businessInfoList[this.currentPackageIndex]?.businessInfo?.packageColumnGroupList || {}
    },
    // 已选数据 唯一类型 businessIds map数据
    selectedBusinessIdsData() {
      return this.getSelectedBusinessIdsData(this.selectedData[this.currentPackageInfo.id] || [])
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
            this.standardMapData = _snapshotJson?.standardMapData || {}
            this.selectedData = _snapshotJson?.selectedData || {}
          }
        }
      }
    }
  },
  methods: {
    // 处理路径
    handlePath(path, size = 1024) {
      return handlePath(path, size)
    },
    // 切换套餐
    handleClickPackage(packageIndex) {
      this.currentPackageIndex = packageIndex
    },
    // 查看更多数据
    handleToogleMore() {
      this.toogleMore = !this.toogleMore
    },
    // 添加空间时 获取对应空间标配产品数据
    getStandardConfigData() {
      const standardData = this.packageColumnGroupList.reduce((prev, next) => {
        if (next.groupName === '套餐标配') {
          const packageData = (next.packageColumnList || []).reduce((prev1, next1) => {
            const productData = (next1.businessInfoList || []).reduce((prev2, next2) => {
              const businessType = next2.businessType
              const uniqueType = businessType === 'sku' ? 'weiyu_yushigui' : businessType === 'package' ? 'weiyu_taobao' : ''
              if (uniqueType) {
                const data = {
                  businessId: next2?.businessId, // 业务ID
                  businessType: next2?.businessType, // 业务类型
                  columnId: next2?.packageColumnId // 商品所属套餐栏目分类id
                }
                if (prev2[uniqueType]) {
                  prev2[uniqueType].push(data)
                  prev2.isSelect = true
                } else {
                  prev2[uniqueType] = [data]
                  prev2.isSelect = true
                }
              }
              return prev2
            }, prev1)
            prev1 = productData
            return prev1
          }, prev)
          prev = packageData
        }
        return prev
      }, {})
      return standardData
    },
    // 获取唯一类型
    // 根据可识别的最外层ID判断
    // 数据结构很乱 没有统一的判断格式
    getUniqueType(item) {
      let uniqueType = ''
      if (['7233878387998067009', '7233878387998067010', '7233878387998066994', '7233878387998066995'].includes(item.id)) {
        uniqueType = 'weiyu_yushigui'
      } else if (['7233878387998067011', '7233878387998067012', '7233878387998066996', '7233878387998066997'].includes(item.id)) {
        uniqueType = 'weiyu_taobao'
      }
      return uniqueType
    },
    // 添加套餐
    handleAddPackage() {
      const _standardMapData = this.$deepClone(this.standardMapData)
      const currentSelectedData = _standardMapData[this.currentPackageInfo.id] || {}
      if (currentSelectedData?.isSelect) {
        _standardMapData[this.currentPackageInfo.id] = { isSelect: false }
      } else {
        _standardMapData[this.currentPackageInfo.id] = this.getStandardConfigData()
      }
      this.standardMapData = _standardMapData
      this.setSpacePackageData()
    },
    // 添加产品、套餐
    // uniqueType 产品 er 套餐对应的唯一类型
    async handleClickAddItem(item, uniqueType) {
      if (!this.standardMapData[this.currentPackageInfo.id]?.isSelect) {
        Modal({
          title: '温馨提示',
          content: `请先选择${this.currentBusinessInfo.packageName}套餐`,
          confirmText: '确定',
          showCancel: false
        })
        return
      }
      const _item = this.$deepClone(item)
      // 从上到下的完整链路ID 例如[门板升级,尊享版,超晶板C级,宣纸白]
      let ids = []
      const oneItem = this.currentPackageInfo
      // ids = [oneItem.id, item.id]
      ids = [item.id]
      _item.ids = ids
      _item.uniqueType = uniqueType
      // 当前产品所属的栏目ID
      _item.columnId = _item.packageColumnId

      // 判断是否已选 再次点击则删除
      const isSelected = (this.selectedBusinessIdsData[uniqueType] || []).includes(item.businessId)
      const _selectedData = this.$deepClone(this.selectedData)
      if (isSelected) {
        _selectedData[oneItem.id] = removeData(_selectedData[oneItem.id] || {}, _item)
        this.selectedData = _selectedData
      } else {
        _selectedData[oneItem.id] = this.addData(_selectedData[oneItem.id] || {}, _item)
        this.selectedData = _selectedData
      }
      this.setSpacePackageData()
    },
    // 设置套餐数据
    setSpacePackageData() {
      const currentSelectedData = this.standardMapData[this.currentPackageInfo.id] || {}
      if (currentSelectedData?.isSelect) {
        if (!this.selectedData[this.currentPackageInfo.id]) {
          this.selectedData[this.currentPackageInfo.id] = {}
        }
      } else {
        delete this.selectedData[this.currentPackageInfo.id]
      }
      // if (currentSelectedData?.isSelect && !this.selectedData[this.currentPackageInfo.id]) {
      //   this.selectedData[this.currentPackageInfo.id] = {}
      // } else {
      //   delete this.selectedData[this.currentPackageInfo.id]
      // }
      const _selectedData = this.$deepClone(this.selectedData)
      const packageMapData = this.businessInfoList.reduce((prev, next) => {
        prev[next.id] = this.$deepClone(next)
        return prev
      }, {})
      const spacePackageData = Object.keys(_selectedData).reduce((prev, next) => {
        // 这里判断是否已选择升级 否则取套餐标准品的数据
        const yushiguiList = getArrayToObject(getObjectFindKey(_selectedData[next], 'weiyu_yushigui'))
        const taobaoList = getArrayToObject(getObjectFindKey(_selectedData[next], 'weiyu_taobao'))
        const yushiguiStandardData = currentSelectedData?.weiyu_yushigui || []
        const taobaoStandardData = currentSelectedData?.weiyu_taobao || []
        const detailList = getArrayToObject(_selectedData[next])
        if (!yushiguiList.length) {
          detailList.push(...yushiguiStandardData)
        }
        if (!taobaoList.length) {
          detailList.push(...taobaoStandardData)
        }
        prev[packageMapData[next].businessId] = {
          businessId: packageMapData[next].businessId,
          businessType: 'plan',
          packagesPlanInfo: {
            packageId: packageMapData[next].businessId,
            detailList: detailList
          },
          columnId: packageMapData[next].packageColumnId
        }
        return prev
      }, {})
      this.$emit('setSpacePackageData', {
        packageData: this.packageData,
        spacePackageData,
        snapshotJson: JSON.stringify({
          standardMapData: this.standardMapData,
          selectedData: this.selectedData
        })
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.pages-price-package__weiyu-package {
  .package-config__tabs {
    margin-top: 24rpxrpx;

    .package-config__tabs-item {
      background: #eeeeee;
      font-size: 24rpx;
      font-weight: 400;
      color: #6a6056;
      height: 60rpx;
      line-height: 60rpx;
      width: calc((100% - 32rpx) / 3);
      text-align: center;
      border-radius: 4rpx;
      &--active {
        background: #fdd4be;
        color: #ce5e20;
      }
    }
  }
  .products-item__tips {
    text-align: center;
    font-size: 28rpx;
    font-weight: 400;
    color: #e08656;
  }
  .weiyu-package__content {
    position: relative;
  }
  .weiyu-package__column {
    background: #fff;
    border-radius: 8rpx;
    position: relative;
    padding: 60rpx 0 0;
    .weiyu-package__column-title {
      width: 260rpx;
      height: 50rpx;
      background: #c19a84;
      border-radius: 0 0 25rpx 25rpx;
      font-size: 24rpx;
      font-weight: 600;
      color: #ffffff;
      line-height: 50rpx;
      text-align: center;
      position: absolute;
      top: 0;
      left: 50%;
      transform: translate(-50%);
    }
    .weiyu-package__column-item--taobao {
      width: calc(100% / 3);
    }
  }
}
</style>
