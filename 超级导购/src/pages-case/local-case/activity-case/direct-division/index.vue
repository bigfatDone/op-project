<template>
  <view class="container">
    <sl-scroll-page
      ref="scrollPage"
      :list="dataList"
      :total="total"
      :loading="loading"
      :showLoad="false"
      @reachBottom="reachBottom"
      :customStyle="scrollStyle"
    >
      <template #content>
        <view class="poster">
          <sl-image-custom
            width="750rpx"
            height="472rpx"
            :src="directDivisionPoster"
            bgColor="#2E2320"
            :showLoading="false"
          ></sl-image-custom>
        </view>

        <view class="op-m-lg">
          <view v-if="!dataList.length" class="op-m-b-30">
            <u-empty mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
          </view>
          <sl-waterfall :list="dataList" ref="opWaterfallRef">
            <template #left="{ leftList }">
              <view v-for="(leftItem, leftIndex) in leftList" :key="leftIndex">
                <CaseItem :item="leftItem" :imgRadius="0" :activityCase="true" :showCP="false" @onVote="onVote()" />
              </view>
            </template>
            <template #right="{ rightList }">
              <view v-for="(rightItem, rightIndex) in rightList" :key="rightIndex">
                <CaseItem :item="rightItem" :imgRadius="0" :activityCase="true" :showCP="false" @onVote="onVote()" />
              </view>
            </template>
          </sl-waterfall>
        </view>

        <view class="copyright">
          <view class="title">— 主办单位 —</view>
          <view class="desc">欧派广东直营事业部、集团营销信息中心</view>
        </view>
      </template>
    </sl-scroll-page>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import CaseItem from '@/components/business/case-scroll-list/item.vue'
import { ACCESS_TOKEN, DEFAULT_HEAD } from '@/utils/_var'
import env from '@/utils/env'
import { waitForUserInfo } from '@/utils/tools'

export default {
  components: { CaseItem },
  data() {
    return {
      loading: 'loadmore',
      directDivisionPoster: `${env.ossProUrl}/MTDS/sale-tool-frontend/images/case/direct_division_poster.png`,
      defaultHAvatar: DEFAULT_HEAD,
      params: {
        caseType: 'LOCAL_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        tags: [],
        orderBy: 'createTime',
        scope: 'prize',
        marketCode: '',
        desc: true,
        pageNo: 1,
        pageSize: 30,
        activityIds: '16'
      },
      dataList: [],
      total: 0,
      votePermission: false,
      // 滚动距离
      scrollTop: 0,
      pageMenuActive: 1
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission']),
    scrollStyle() {
      return { height: '100vh', backgroundColor: '#2E2320' }
    }
  },
  methods: {
    ...mapActions(['userInfoInit', 'checkUserMenuToPost']),
    reachBottom() {
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 获取案例投票的权限
    async getVotePermission() {
      await waitForUserInfo()
      const permission = '/local-cases/page/vote'
      await this.checkUserMenuToPost({
        permission: [permission]
      })
      // 根据活动获取投票权限 activityId：activityId + 'B' or activityId + 'C'
      const { status, data } = await this.$http('case/sanshiyebucanVoteByActivityId', {
        activityId: `${this.params.activityIds}B`,
        caseId: ''
      })
      this.votePermission = this.userMenuPermission[permission] && Boolean(status && data)
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      if (pageNo === 1) {
        this.dataList = []
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http('case/getPrizeCase', params, {
        loading: '请求数据中'
      })
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      const list = (data.records || []).reduce((prev, next, index) => {
        prev.push({
          ...next,
          headSculpture: next?.headSculpture || this.defaultHAvatar,
          image: next.coverImg,
          businessType: this.params.caseType,
          scope: this.params.scope,
          biType: 'local-case',
          tagTypes: [],
          activityName: '',
          votePermission: this.votePermission,
          coverHeight: '360rpx',
          coverMode: 'aspectFill',
          hasPanorama: false,
          showVote: true,
          sortNo: (pageNo - 1) * params.pageSize + index + 1,
          voteCountStyle: 'color: #A47659',
          voteBtnStyle: 'background-image: linear-gradient(90deg, #E7AB87 1%, #472A17 100%);'
        })
        return prev
      }, [])
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    async onVote() {
      this.$Toast('投票成功')
      await this.getDataList()
    }
  },
  async onLoad(query) {
    if (query.token) {
      this.$store.commit('setToken', query.token)
      this.$storage.setItem(ACCESS_TOKEN, query.token)
      await this.userInfoInit()
    }

    if (query?.activityIds) {
      this.params.activityIds = query.activityIds
    }
    await this.getVotePermission()
    this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
.container {
  height: 100vh;
  width: 750rpx;
  .poster {
    height: 472rpx;
  }
}

.copyright {
  padding-bottom: 48rpx;

  .title {
    margin-bottom: 12rpx;
    font-size: 24rpx;
    color: #fff;
    text-align: center;
    opacity: 0.7;
  }

  .desc {
    font-size: 18rpx;
    color: #fff;
    text-align: center;
    opacity: 0.6;
  }
}
</style>
