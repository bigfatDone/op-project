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
    <!-- <div class="my-program" @click="jumpToList">我的套餐方案</div> -->
    <!-- 详细配置 -->
    <ConfigDetail :list="packageDetail.optionsDetail"></ConfigDetail>
    <template v-if="planDetail">
      <ProductionPanel :title="m.groupName" v-for="m in planDetail.detailGroupList" :key="m.groupId">
        <view class="group" v-for="group in m.detailGroupList" :key="group.groupId">
          <template v-if="group.businessType === 'sku' || group.businessType === 'package'">
            <ProductionGroup :group="group" :showSelectedWord="true">
              <view class="item" v-for="item in group.list" :key="item.id">
                <ProductionItem :item="item"></ProductionItem>
              </view>
            </ProductionGroup>
          </template>
        </view>
        <!-- 名品加价购/好礼满额送 只有一层 -->
        <view class="group" v-for="item in m.detailList" :key="item.id">
          <template v-if="item.businessType === 'famous_product'">
            <ProductionGroup :group="m">
              <ProductionItemFamousProduct :value="item"></ProductionItemFamousProduct>
            </ProductionGroup>
          </template>
          <template v-else-if="item.businessType === 'gift'">
            <ProductionGroup :group="m">
              <ProductionItemGift :value="item"></ProductionItemGift>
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
          <div class="btn share-btn" @click="handleShare">分享</div>
        </div>
      </div>
    </template>
    <SharePopup ref="SharePopup" :shareData="shareData" @confirm="onShareConfirm" biType="ai-package"></SharePopup>
  </view>
</template>

<script>
import { imageConfig } from '@/pages-price-package/static/config'

import ConfigDetail from '../package-detail/components/package-standard/config-detail.vue'
import ProductionPanel from './components/production-panel'
import ProductionItem from './components/production-item'
import ProductionItemGift from './components/production-item/gift.vue'
import ProductionItemFamousProduct from './components/production-item/famous-product.vue'
import ProductionGroup from './components/production-group'
import SharePopup from '@/root-components/share-popup/index.vue'

export default {
  components: {
    ConfigDetail,
    ProductionPanel,
    ProductionItem,
    ProductionItemGift,
    ProductionItemFamousProduct,
    ProductionGroup,
    SharePopup
  },
  data() {
    return {
      imageConfig,
      query: {},
      isEdit: false,
      packageDetail: {
        packageName: '',
        banners: [],
        optionsDetail: []
      },
      planDetail: null
    }
  },
  computed: {
    shareData() {
      return {
        title: this.packageDetail.packageName || '',
        image: this.packageDetail.banners[0] || '',
        planId: this.planDetail?.id || '',
        // 橱柜套餐方案
        shareType: 'sale-tool-cupboard-ai-package',
        businessType: 'PACKAGES'
      }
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
      this.packageDetail.packageName = data.packageName
      this.packageDetail.banners = data.coverImageList.map((x) => x.path)
      const taochanbiaopei = data.packageColumnGroupList.find((x) => x.groupId === 0 || x.groupName === '套餐标配')
      const xiangxipeizhi = taochanbiaopei.packageColumnList.find((x) => x.columnName === '详细配置')
      this.packageDetail.optionsDetail = xiangxipeizhi.businessInfoList
    },
    async getDetailById(planId) {
      const { status, data } = await this.$http('pricePackage/queryPackagePlanDetailById', { planId })
      if (!status || !data) {
        this.loadStatus = 'error'
        return false
      }
      // console.log('detail', data)
      // 根据查询的方案关联的方案模板查询基础配置。
      await this.getPackageDetail(data.packageId) // 调试先去掉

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
                  desc: (d.skuDescribe || '').split('\n')
                }))
              )
            )
          }))
        }))
      }
      // console.log('this.planDetail', this.planDetail)
    },
    handleShare() {
      this.$refs.SharePopup.show()
    },
    onShareConfirm() {
      this.behaviorCreate()
    },
    async behaviorCreate() {
      const params = {
        categoryId: '',
        businessId: this.shareData.planId,
        businessName: this.shareData.title,
        businessType: this.shareData.businessType,
        actionType: 'SHARE'
      }
      try {
        this.$http('case/behaviorCreate', params, { hasToast: false })
      } catch (error) {
        console.error('behaviorCreate', error)
      }
    }
  },
  async onLoad(query) {
    this.query = query
    this.$showLoading('套餐配置加载中')
    if (query.id) {
      await this.getDetailById(query.id)
    } else {
      return this.$back()
    }
    this.$hideLoading()

    if (query.share) {
      this.handleShare()
    }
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
    background: linear-gradient(14deg, #d87744, #e08656);
    border-top-right-radius: 35rpx;
    border-bottom-right-radius: 35rpx;
    text-indent: 1em;
    font-size: 24rpx;
    color: #fff;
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
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    &-placeholder {
      height: 148rpx;
    }
    .share-btn {
      flex: 1;
      height: 100rpx;
      line-height: 100rpx;
      background: #e89365;
      border-radius: 50rpx;
      color: #ffffff;
      font-size: 36rpx;
      font-family: PingFang SC;
      font-weight: 600;
      margin-left: 24rpx;
      background: #4bc79d;
      text-align: center;
    }
  }
}
</style>
