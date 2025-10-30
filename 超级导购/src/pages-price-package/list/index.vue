<template>
  <view class="package-list">
    <view class="package-list-li" v-for="(item, index) in dataList" :key="index" @click="jumpToPage(item)">
      <sl-image-custom
        :lazyLoad="true"
        :showError="false"
        :showLoading="false"
        :src="item.coverImage"
        bgColor="transparent"
        width="100%"
        mode="widthFix"
      ></sl-image-custom>
      <view class="title">{{ item.title }}</view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
export default {
  data() {
    return {
      categoryType: {
        chugui: {
          routeName: 'cupboard-package-detail',
          marketClassify: 'OP-CG0'
        },
        oboli: {
          routeName: 'ouboli-budget-quotation',
          marketClassify: 'OB-OBL1'
        }
      },
      dataList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 是否已登录
    isLogined() {
      return this.userInfo && this.userInfo?.id
    },
    // 登录用户为集团人员 并且不在营销线下
    isGroupNotMarketingLine() {
      return this?.userInfo?.isGroupNotMarketingLine
    },
    // 是否集团人员(){
    isGroup() {
      const orgNo = this.userInfo?.orgNo || ''
      return orgNo.toLocaleUpperCase() === 'OPPEIN.COM'
    },
    // 登录用户所属营销线
    belongMarketClassifyList() {
      const belongMarketClassifyList = this?.userInfo?.belongMarketClassifyList || []
      return belongMarketClassifyList.reduce((prev, next) => {
        if (next?.belongMarketClassify && !prev.includes(next.belongMarketClassify)) {
          prev.push(next.belongMarketClassify)
        }
        return prev
      }, [])
    }
  },
  methods: {
    // 获取列表数据
    async getDataList() {
      const { status, data, message } = await this.$http('pricePackage/listPortal', {})
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.dataList = (data || []).map((item) => {
        item.routeName = this.categoryType[item.type]['routeName']
        item.show = this.isGroup || this.checkBelongMarketClassify(this.categoryType[item.type]['marketClassify'])
        item.coverImage = handlePath(item.coverImage)
        return item
      })
    },
    // 检测当前用户是否在某个营销线内
    checkBelongMarketClassify(belongMarketClassify) {
      // 集团非营销人员特殊标识 NO-BMC(集团非营销人员可见)
      if (this.isGroupNotMarketingLine && belongMarketClassify === 'NO-BMC') {
        return true
      }
      return this.belongMarketClassifyList.includes(belongMarketClassify)
    },
    jumpToPage(item) {
      this.$jumpTo({ name: item.routeName, params: { id: item.packageId || '' } })
    }
  },
  onLoad() {
    this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
.package-list {
  padding: 24rpx;
  box-sizing: border-box;
  .package-list-li {
    background: #fff;
    margin-bottom: 24rpx;
    border-radius: 10rpx;
    .title {
      text-align: center;
      padding: 24rpx 0;
      font-size: 30rpx;
      font-weight: 600;
      color: #333;
    }
  }
}
</style>
