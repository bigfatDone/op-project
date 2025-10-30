<template>
  <view class="pages-price-package__cupboard-shopping-cart">
    <!-- 封面 -->
    <sl-image-custom
      v-for="(path, index) in packageDetail.banners"
      :key="index"
      :lazyLoad="true"
      :src="path"
      width="100%"
      mode="widthFix"
    ></sl-image-custom>
    <!-- 列表页 -->
    <div class="my-program" @click="jumpToList">我的套餐方案</div>
    <!-- 详细配置 -->
    <ConfigDetail :list="packageDetail.optionsDetail"></ConfigDetail>
    <template v-if="planDetail">
      <ProductionPanel :title="m.groupName" v-for="m in planDetail.detailGroupList" :key="m.groupId">
        <view class="group" v-for="group in m.detailGroupList" :key="group.groupId">
          <template v-if="group.businessType === 'sku'">
            <ProductionGroup :group="group" :showSelectedWord="true">
              <view class="item" v-for="item in group.list" :key="item.id">
                <!-- <ProductionItemGift v-if="item.businessType === 'gift'" :item="item" :isEdit="isEdit"></ProductionItemGift> -->
                <ProductionItem
                  :item="item"
                  :isEdit="isEdit"
                  :actions="['delete']"
                  @delete="(item) => deleteProductionItem(m, group)(item)"
                ></ProductionItem>
              </view>
            </ProductionGroup>
          </template>
          <template v-else-if="group.businessType === 'package'">
            <ProductionGroup
              :group="group"
              :isEdit="isEdit"
              :showSelectedWord="true"
              :actions="['delete']"
              @delete="(group) => deleteProductionGroup(m)(group)"
            >
              <view class="item" v-for="item in group.list" :key="item.id">
                <ProductionItem :item="item" :isEdit="isEdit"></ProductionItem>
              </view>
            </ProductionGroup>
          </template>
        </view>
        <!-- 名品加价购/好礼满额送 只有一层 -->
        <view class="group" v-for="item in m.detailList" :key="item.id">
          <template v-if="item.businessType === 'famous_product'">
            <ProductionGroup :group="m" :isEdit="isEdit" :actions="['delete']" @delete="(group) => deleteProductionGroup(m)(group)">
              <ProductionItemFamousProduct :value="item" :isEdit="isEdit"></ProductionItemFamousProduct>
            </ProductionGroup>
          </template>
          <template v-else-if="item.businessType === 'gift'">
            <ProductionGroup :group="m" :isEdit="isEdit" :actions="['delete']" @delete="(group) => deleteProductionGroup(m)(group)">
              <ProductionItemGift :value="item" :isEdit="isEdit"></ProductionItemGift>
            </ProductionGroup>
          </template>
        </view>
      </ProductionPanel>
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
      <div class="bottom-panel-placeholder safe-padding-bottom"></div>
      <div class="bottom-panel op-p-lg">
        <div class="safe-padding-bottom op-flex">
          <div class="btn save-btn" @click="handleSubmit('save')">保存</div>
          <div class="btn share-btn" @click="handleSubmit('share')">分享</div>
          <div class="price-panel">
            <text class="unit">￥</text>
            <text class="price">?</text>
          </div>
        </div>
      </div>
    </template>

    <CustomDialog ref="CustomDialog" title="温馨提示" :showCancelButton="true"></CustomDialog>
    <SubmitPopup
      ref="SubmitPopup"
      placeholderName="13800方案套餐1"
      @save="jumpToDetail"
      @jumpToDetail="jumpToDetail"
      @jumpToShare="jumpToShare"
    ></SubmitPopup>
  </view>
</template>

<script>
import ConfigDetail from '../package-detail/components/package-standard/config-detail.vue'
import ProductionPanel from './components/production-panel'
import ProductionItem from './components/production-item'
import ProductionItemGift from './components/production-item/gift.vue'
import ProductionItemFamousProduct from './components/production-item/famous-product.vue'
import ProductionGroup from './components/production-group'
import SubmitPopup from './components/submit-popup'
import CustomDialog from './components/custom-dialog'
import { Toast } from '@/utils/dialog'
import { imageConfig } from '@/pages-price-package/static/config'

export default {
  components: {
    ConfigDetail,
    ProductionPanel,
    ProductionItem,
    ProductionItemGift,
    ProductionItemFamousProduct,
    ProductionGroup,
    CustomDialog,
    SubmitPopup
  },
  data() {
    return {
      imageConfig,
      query: {},
      isEdit: true,
      packageDetail: {
        banners: [],
        optionsDetail: []
      },
      planDetail: null
    }
  },
  methods: {
    // 获取套餐封面，套餐标配-详细配置
    async getPackageDetail(packageId) {
      // packageId = '7233878387998066180' // test
      const { status, data } = await this.$http('pricePackage/packagesQueryDetail', { packageId })
      if (!status) {
        return
      }
      this.packageDetail.banners = data.coverImageList.map((x) => x.path)
      const taochanbiaopei = data.packageColumnGroupList.find((x) => x.groupId === 0 || x.groupName === '套餐标配')
      const xiangxipeizhi = taochanbiaopei.packageColumnList.find((x) => x.columnName === '详细配置')
      this.packageDetail.optionsDetail = xiangxipeizhi.businessInfoList
    },
    async init() {
      if (this.query.id) {
        await this.getDetailById(this.query.id)
      } else {
        await this.getDetail()
      }
    },
    async getDetailById(planId) {
      const { status, data } = await this.$http('pricePackage/queryPackagePlanDetailById', { planId })
      if (!status || !data) {
        this.loadStatus = 'error'
        return false
      }
      await this.handleDetail(data)
    },
    async getDetail() {
      const { status, data } = await this.$http('pricePackage/queryPackagePlanDetailDraftOnCurrentUser')
      if (!status || !data) {
        this.loadStatus = 'error'
        return false
      }
      await this.handleDetail(data)
    },
    async handleDetail(data) {
      // console.log('detail', data)
      this.planDetail = {
        ...data,
        detailGroupList: data.detailGroupList.map((a, ai) => ({
          // tag: `${ai}`, // 大标题层
          ...a,
          detailGroupList: a.detailGroupList.map((b, bi) => ({
            // tag: `${ai}-${bi}`, // 分组选择层
            ...b,
            // 将每个group下面的套餐和sku平铺展示在第三层
            list: Array.prototype.concat.apply(
              [],
              b.detailList.map((c, ci) =>
                c.skuInfoList.map((d, di) => ({
                  // tag: `${ai}-${bi}-${ci}-${di}`, // 分组选择层
                  ...d,
                  deleteId: c.id, // 删除时使用上一层的id和businessType
                  deleteType: c.businessType,
                  desc: (d.skuDescribe || '').split('\n')
                }))
              )
            )
          }))
        }))
      }
      // console.log('this.planDetail', this.planDetail)
    },
    // 判断产品组是否可以删除
    checkGroupDeletable(module, group) {
      if (module.groupName === '套餐标配' || module.groupId === '0') {
        if (group.detailList.length <= 1) {
          Toast(`${module.groupName}中的${group.groupName}不允许删除`)
          return false
        }
      }
      const list = ['水槽', '烟灶', '水槽升级', '烟灶升级']
      if (list.includes(group.groupName)) {
        const arr = Array.prototype.concat
          .apply(
            [],
            this.planDetail.detailGroupList.map((x) => x.detailGroupList)
          )
          .filter((x) => x.groupName === group.groupName)
        // console.log('checkItemDeletable', arr)
        if (arr.length === 1 && arr[0].detailList.length === 1) {
          Toast(`方案中至少需包含一个[${group.groupName}]，不允许删除`)
          return false
        }
      }
      return true
    },
    // 删除产品组
    deleteProductionGroup(module) {
      return (group) => {
        if (!this.checkGroupDeletable(module, group)) {
          return false
        }
        // Confirm({
        this.$refs.CustomDialog.show({
          content: '确认清除当前加购数据？请谨慎操作',
          confirm: async () => {
            console.log('delete group: ', module, group)
            // 逐个删除组内产品
            for (let i = 0; i < group.detailList.length; i++) {
              const item = group.detailList[i]
              const params = {
                planId: this.planDetail.id,
                businessId: item.id,
                businessType: item.businessType
              }
              const { status, message } = await this.$http('pricePackage/deletedPackagePlanInGoods', params)
              if (!status) {
                Toast(message || '删除失败请重试')
                break
                // return false
              }
            }
            // Toast('删除成功')
            await this.init()
          }
        })
        // 删除产品后，需要判断产品组是否为空，若空，则删除组
      }
    },
    // 判断产品是否可以删除
    checkItemDeletable(module, group, item) {
      if (module.groupName === '套餐标配' || module.groupId === '0') {
        if (group.detailList.length <= 1) {
          Toast(`${module.groupName}中的${group.groupName}不允许删除`)
          return false
        }
      }
      const list = ['拉篮', '门板花色', '台面花色', '门板升级', '台面升级', '拉篮升级']
      if (list.includes(group.groupName)) {
        const arr = Array.prototype.concat
          .apply(
            [],
            this.planDetail.detailGroupList.map((x) => x.detailGroupList)
          )
          .filter((x) => x.groupName === group.groupName)
        // console.log('checkItemDeletable', arr)
        if (arr.length === 1 && arr[0].detailList.length === 1) {
          Toast(`方案中至少需包含一个[${group.groupName}]，不允许删除`)
          return false
        }
      }
      return true
    },
    // 删除产品
    deleteProductionItem(module, group) {
      return (item) => {
        if (!this.checkItemDeletable(module, group, item)) {
          return false
        }
        // Confirm({
        this.$refs.CustomDialog.show({
          content: '确认清除当前加购数据？请谨慎操作',
          confirm: async () => {
            console.log('delete item: ', module, group, item)
            const params = {
              planId: this.planDetail.id,
              businessId: item.deleteId,
              businessType: item.deleteType
            }
            const { status, message } = await this.$http('pricePackage/deletedPackagePlanInGoods', params)
            if (!status) {
              Toast(message || '删除失败')
            } else {
              Toast('删除成功')
              await this.init()
            }
          }
        })
        // 删除产品后，需要判断产品组是否为空，若空，则删除组
      }
    },
    handleSubmit(type = 'save') {
      // 传入组合完成的保存参数。
      const params = {
        planId: this.planDetail.id, // 方案ID
        planName: this.planDetail.planName, // 方案名
        customerId: this.planDetail.customerId, // 关联客户ID/潜客ID
        customerType: this.planDetail.customerType, // 客户/潜客
        customerTel: this.planDetail.customerTel, // 客户电话
        customerName: this.planDetail.customerName // 客户姓名
      }
      this.$refs.SubmitPopup.show(type, params)
    },
    jumpToList() {
      this.$jumpTo('my-program')
    },
    jumpToDetail() {
      this.$jumpTo({
        name: 'cupboard-shopping-detail',
        params: {
          id: this.planDetail.id
        }
      })
    },
    jumpToShare() {
      this.$jumpTo({
        name: 'cupboard-shopping-detail',
        params: {
          id: this.planDetail.id,
          share: true
        }
      })
    }
  },
  async onLoad(query) {
    this.query = query
    this.$showLoading('套餐配置加载中')
    await this.init()
    // 根据查询的方案关联的方案模板查询基础配置。
    if (process.env.NODE_ENV !== 'development') {
      // 调试先去掉
      await this.getPackageDetail(this.planDetail.packageId)
    }
    this.$hideLoading()
  }
}
</script>

<style lang="scss" scoped>
.pages-price-package__cupboard-shopping-cart {
  .my-program {
    position: absolute;
    left: 0;
    top: 24rpx;
    width: 226rpx;
    height: 70rpx;
    line-height: 70rpx;
    background: #9c202c;
    border-top-right-radius: 35rpx;
    border-bottom-right-radius: 35rpx;
    text-indent: 1em;
    font-size: 24rpx;
    color: #fff;
    z-index: 1;
  }
  .item + .item {
    margin-top: 24rpx;
    padding-top: 24rpx;
    position: relative;
    &::before {
      content: '';
      display: block;
      height: 1rpx;
      background-color: #ede3df;
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
    }
  }
  .bottom-panel {
    background-color: #fff;
    text-align: center;
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    &-placeholder {
      height: 148rpx;
    }
    .btn {
      width: 230rpx;
      height: 100rpx;
      line-height: 100rpx;
      background: #e89365;
      border-radius: 50rpx;
      color: #ffffff;
      font-size: 36rpx;
      font-family: PingFang SC;
      font-weight: 600;
    }
    .save-btn {
      background: #e89365;
    }
    .share-btn {
      margin-left: 24rpx;
      background: #4bc79d;
    }
    .price-panel {
      flex: 1;
      margin-left: 24rpx;
      color: #e08656;
      font-family: PingFang SC;
      text-align: center;
    }
    .unit {
      font-size: 36rpx;
      font-weight: 400;
    }
    .price {
      font-size: 60rpx;
      font-weight: 600;
    }
  }
}
</style>
