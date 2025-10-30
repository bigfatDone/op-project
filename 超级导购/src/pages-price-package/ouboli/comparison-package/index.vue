<template>
  <view class="comparison-package">
    <u-checkbox-group shape="circle" activeColor="#EABF49" v-model="checks" @change="checkboxChange">
      <view class="comparison-package-content">
        <view class="comparison-package-li" v-for="(item, index) in dataList" :key="index">
          <view class="op-m-r-20">
            <u-checkbox :name="item.packageId"></u-checkbox>
          </view>
          <view class="image-box" @click="clickImage(item)">
            <sl-image-custom
              :lazyLoad="true"
              :showError="false"
              :showLoading="false"
              :src="item.coverImage"
              bgColor="transparent"
              width="100%"
              mode="widthFix"
            ></sl-image-custom>
          </view>
        </view>
      </view>
    </u-checkbox-group>
    <QuotationFooter :list="btnList" @handle="jumpPage"></QuotationFooter>
  </view>
</template>

<script>
// 对比套餐
import QuotationFooter from '../components/QuotationFooter.vue'
import { deepClone, handlePathV2 } from '@/utils/tools'
import { ouboliMarketPriceId } from '@/pages-price-package/static/config'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
export default {
  components: {
    QuotationFooter
  },
  data() {
    return {
      btnList: [{ text: '套餐对比' }],
      planId: '',
      originPackageIds: [], // 当前方案已关联的套餐id，用于匹配新增和删除套餐
      newPackageIdList: [], // 在原关联的套餐上新增的套餐
      delPackageIdList: [], // 在原关联的套餐上去除的套餐
      checks: [],
      dataList: [],
      type: 'add', // 可选值 edit 区分是添加还是修改，添加为前进页面，修改是后退页面
      houseArea: null,
      houseType: '',
      totalBudget: null
    }
  },
  methods: {
    // 获取列表数据
    async getDataList() {
      const { status, data, message } = await this.$http('pricePackage/listQuotationPackage', { packageType: 'oboli' })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.dataList = (data || [])
        .map((item) => {
          item.coverImage = handlePathV2({ path: item?.coverImg?.ossKey || DEFAULT_NO_DATA_IMAGE })
          return item
        })
        .filter((item) => item.coverImg)
    },
    async getDuotationPlanById() {
      const { status, data, message } = await this.$http('pricePackage/quotationPlanById', { id: this.planId })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      // 打开页面的时候存起当前方案已关联的套餐id数组
      this.originPackageIds = data && deepClone(data.columnPackagePidList)
      // 回显已关联的套餐id
      this.checks = data && deepClone(data.columnPackagePidList)
    },
    clickImage(item) {
      uni.setStorageSync('detailImageList', item.detailImageList)
      this.$jumpTo({ name: 'ouboli-package-detail', params: { planId: this.planId, packageId: item.packageId, type: this.type } })
    },
    checkboxChange(e) {
      if (!this.originPackageIds.length) {
        this.newPackageIdList = e
      } else {
        // 在原关联的套餐上新增的套餐
        this.newPackageIdList = e.filter((item) => !this.originPackageIds.includes(item))
        // 在原关联的套餐上去除的套餐,
        this.delPackageIdList = this.originPackageIds.filter((item) => !e.includes(item) && !item === ouboliMarketPriceId)
      }
    },
    jumpPage() {
      if (!this.checks.length) {
        this.$Toast('请选择套餐')
        return
      }
      if (this.type === 'add') {
        this.$jumpTo({
          type: 'redirectTo',
          name: 'ouboli-package-comparison',
          params: {
            planId: this.planId,
            newPackageIdList: this.newPackageIdList.join(','),
            delPackageIdList: this.delPackageIdList.join(',')
          }
        })
      } else {
        uni.$emit('updatePackage', {
          newPackageIdList: this.newPackageIdList,
          delPackageIdList: this.delPackageIdList
        })
        uni.navigateBack()
      }
    }
  },
  async onLoad(query) {
    this.planId = query?.planId
    this.type = query?.type || 'add'
    this.houseArea = query?.houseArea
    this.houseType = query?.houseType
    this.totalBudget = query?.totalBudget
    await this.getDataList()
    await this.getDuotationPlanById()
    uni.$off('checkPackage')
    uni.$on('checkPackage', (obj) => {
      if (!this.checks.includes(obj.id)) {
        this.checks.push(obj.id)
      }
      this.checkboxChange(this.checks)
      if (obj.jump) {
        setTimeout(() => {
          this.jumpPage()
        }, 500)
      }
    })
  },
  onunload() {
    uni.$off('checkPackage')
  }
}
</script>

<style lang="scss" scoped>
.comparison-package {
  padding-bottom: 146rpx;
  .comparison-package-content {
    width: 100%;
    padding: 24rpx 24rpx 24rpx 30rpx;
    .comparison-package-li {
      width: 100%;
      overflow: auto;
      display: flex;
      align-items: center;
      margin-bottom: 24rpx;
      .image-box {
        flex: 1;
        border-radius: 10rpx;
        overflow: hidden;
      }
    }
  }
}
</style>
