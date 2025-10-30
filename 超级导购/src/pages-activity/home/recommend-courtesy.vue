<template>
  <sl-scroll-page :loading="loading" :list="dataList" :total="total" @reachBottom="reachBottom">
    <view slot="head">
      <sl-navbar :showSearchBtn="false"></sl-navbar>
    </view>
    <view slot="content" class="op-p-t-20">
      <view class="operate-bar">
        <view class="operate-tips-btn" @click="onGotoOperateTips">操作指引</view>
      </view>
      <view class="op-p-20 op-m-b-20 op-bg-fff" v-for="(item, index) in dataList" :key="index" @click="jumpToInfo(item)">
        <view>
          <sl-image-custom mode="widthFix" width="100%" radius="16rpx" :src="handleImgFn(item.imgUrl)"></sl-image-custom>
        </view>
        <view class="op-m-t-20 cms_list_title">{{ item.knInfoExtend.title }}</view>
        <view class="op-m-t-20 cms_list_title2">{{ item.knInfoExtend.subTitle }}</view>
      </view>
    </view>
  </sl-scroll-page>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
import env from '@/utils/env'
export default {
  data() {
    return {
      loading: 'nomore',
      cmsListParams: {
        andConditions: [
          { field: 'knInfo.status', value: 1, sign: 'eq' },
          { field: 'knInfo.websiteId', value: '', sign: 'eq' }
        ],
        orConditions: [{ field: 'knInfoCategoryList.id', value: '', sign: 'eq' }],
        descFields: ['knInfo.roofPlacement', 'knInfoExtend.articleSort', 'knInfo.lastUpdateDt'],
        pageNo: 0,
        pageSize: 20
      },
      saleToolWebsiteId: {
        sit: 'ae27c6a0aa9144469333ccae22aeb409',
        uat: 'ae27c6a0aa9144469333ccae22aeb409',
        ver: 'e7dcd29c54994fd8b92c84f08dac20c8',
        pro: '4e39046d294e49ca80ff77a542c93de5'
      },
      // B端栏目ID
      userCenterRecommendActivityId: {
        sit: '1633007112878903297',
        uat: '1633007112878903297',
        ver: '1633007112878903297',
        pro: '1633004702382673922'
      },
      cmsListAllNo: 1,
      total: 0,
      cmsIsLoadEnd: false,
      cmsListData: [],
      dataList: [],
      mcsList: [],
      catalogId: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    envType() {
      return process?.env?.VUE_APP_NODE_ENV_TYPE?.toLowerCase() || 'pro'
    }
  },
  methods: {
    handleImgFn(path) {
      return handlePath(path, null, false)
    },
    // 个人中心推荐活动列表
    async getUserCenterActivityList() {
      this.cmsIsLoadEnd = false
      if (this.cmsListParams.pageNo >= this.cmsListAllNo) {
        this.cmsIsLoadEnd = true
        return
      }
      if (this.cmsListParams.pageNo === 0) {
        this.cmsListData = []
      }
      const isOppein = (this.userInfo?.orgNo || '').toLocaleUpperCase() === 'OPPEIN.COM'
      const isHaveOppein = this.userInfo?.brandCategoryList.filter((x) => x.brand === 'brand_oppein')
      if (!isOppein && !isHaveOppein.length) {
        this.cmsListData = []
        this.cmsIsLoadEnd = true
        this.$forceUpdate()
        return
      }
      this.cmsListParams.pageNo += 1
      this.cmsListParams.andConditions[1].value = this.saleToolWebsiteId[this.envType]
      this.cmsListParams.orConditions[0].value = this.userCenterRecommendActivityId[this.envType]
      const { status, data, message } = await this.$http('userCenter/cmsList', this.cmsListParams, { loading: true, hasToast: false })
      if (!status) {
        return this.$Toast(message)
      }
      const list = data.records || []
      list.forEach((item) => {
        item.checked = false
      })
      this.cmsListAllNo = data?.pages ? parseInt(data?.pages) : 1
      this.total = data?.total
      this.cmsListData = this.cmsListData.concat(list)
      this.cmsIsLoadEnd = true
      this.$forceUpdate()
    },
    async reachBottom() {
      if (this.total > this.dataList.length) {
        await this.getUserCenterActivityList()
      }
    },
    jumpToInfo(item) {
      if (!item?.knInfoExtend?.toMpRoute && !item?.knInfoExtend?.jumpHref) {
        return
      }
      if (item?.knInfoExtend?.jumpHref) {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${item?.knInfoExtend?.jumpHref}`),
            opCollectId: 'sale-tool-page-h5-zhinengsheji'
          }
        })
        return
      }
      this.$jumpTo({
        url: item?.knInfoExtend?.toMpRoute,
        params: {
          cmsId: item.id
        }
      })
    },
    async onGotoOperateTips() {
      await this.getMcsDetail()
      if (this.mcsList && this.mcsList.length === 1) {
        this.$jumpTo({
          name: 'scene-operation-guidance',
          params: { articleId: this.mcsList[0].id, title: this.mcsList[0].title }
        })
      } else {
        this.$jumpTo({ name: 'scene-operation-guidance-List', params: { catalogId: this.catalogId } })
      }
    },
    async getMcsDetail() {
      const catalogId = {
        UAT: '927995448131244035',
        PRO: '927993745936560163'
      }
      this.catalogId = catalogId[env.nodeEnvType]
      const { status, data } = await this.$http('business/selectArticlePage', {
        searchType: 'mtds_superguide',
        catalogId: this.catalogId
      })
      if (!status) {
        return
      }
      this.mcsList = data.records
    }
  },
  async onLoad(query) {
    await this.getUserCenterActivityList()
    this.dataList = this.cmsListData.map((item) => {
      return {
        imgUrl: item?.knInfo?.picture,
        ...item
      }
    })
    this.loading = 'success'
  }
}
</script>
<style lang="scss" scoped>
.cms_list_title {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
}
.cms_list_title2 {
  font-size: 22rpx;
  color: #999;
}

.operate-bar {
  display: flex;
  justify-content: flex-end;
  padding: 0 20rpx 20rpx;
}

.operate-tips-btn {
  width: 178rpx;
  line-height: 66rpx;
  border-radius: 33rpx;
  font-size: 28rpx;
  color: #fff;
  text-align: center;
  background: #4378ff;
}
</style>
