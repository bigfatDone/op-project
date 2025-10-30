<template>
  <view>
    <sl-navbar
      searchType="DESIGN_CASE"
      :customStyle="{
        bgColor: '#000',
        leftBgColor: '#000',
        leftBorderColor: '#fff',
        iconColor: '#fff',
        iconSize: '32rpx',
        titleColor: '#fff',
        titleSize: '28rpx'
      }"
    ></sl-navbar>
    <view id="ershiyebuV1Container" :style="containerStyle" class="container">
      <view class="placeholder" />
      <!-- 取消分页 一页展示所有数据 -->
      <!-- <sl-sticky-v2 :offsetTop="ershiyebuV1ContainerTop" :scrollTop="scrollTop" contentBgColor="transparent">
        <view class="menu">
          <view
            v-for="item in pageMenuList"
            :key="item.page"
            :class="['menu-item', { active: item.page === pageMenuActive }]"
            @click="onMenuClick(item.page)"
          >
            {{ item.label }}
          </view>
        </view>
      </sl-sticky-v2> -->
      <view class="case-list">
        <view v-for="item in dataList" :key="item.id" class="case-item">
          <CaseItem :item="item" :activityCase="true" />
        </view>
      </view>
      <view class="copyright">
        <view class="title">— 主办单位 —</view>
        <view class="desc">欧派营销第三事业部、集团营销信息中心</view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import CaseItem from '@/components/business/case-scroll-list/item.vue'
import { waitForUserInfo } from '@/utils/tools'
import { getBoundingClientRect } from '@/utils/uniapi'
import { ACCESS_TOKEN } from '@/utils/_var'
import env from '@/utils/env'

const pageSize = 20
// const pageMenuList = Array.from({ length: 5 }, (_, index) => {
//   const page = index + 1
//   return {
//     page,
//     label: `${page * pageSize - pageSize + 1}-${page * pageSize}号`
//   }
// })

export default {
  components: { CaseItem },
  data() {
    return {
      loading: 'loadmore',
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
        pageSize,
        activityIds: '4'
      },
      dataList: [],
      total: 0,
      // 滚动距离
      scrollTop: 0,
      ershiyebuV1ContainerTop: 0,
      votePermission: false,
      // pageMenuList,
      pageMenuActive: 1
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission']),
    contentHeight() {
      return `calc(100vh - ${this.scrollTopHeight + 88}px)`
    },
    containerStyle() {
      const bgImage = `${env.ossUrl}/MTDS/sale-tool-frontend/images/case/activity-case/sanshiyebu-v1.jpg`
      return `
        background: url('${bgImage}') no-repeat center top,
        #255cb6 no-repeat center 396rpx;
        background-size: 100% auto, 100% 100%;
      `
    }
  },
  methods: {
    ...mapActions(['userInfoInit', 'checkUserMenuToPost']),
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      params.searchType = ''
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
      const list = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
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
          voteCountStyle: 'color: #0327b3',
          voteBtnStyle: 'background-image: linear-gradient(115deg, #4076fb 0%, #010073 100%);'
        })
        return prev
      }, [])

      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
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
    async getLocalCaseActivityList() {
      const isOppein = this.userInfo.orgNo === 'OPPEIN.COM'
      const params = { activityMobile: isOppein ? '' : this.userInfo.mobile }
      const { status, data } = await this.$http('case/localCaseActivityList', params)

      if (isOppein || (status && data.length > 0)) {
        const activityList = data.map(({ id, activityName }) => ({ label: activityName, value: id }))
        return [{ label: '全部', value: '' }, ...activityList]
      }
      return []
    },
    onMenuClick(page) {
      if (page === this.pageMenuActive) {
        return
      }
      this.dataList = []
      this.getDataList(page)
      this.pageMenuActive = page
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

    const eleTop = await getBoundingClientRect('#ershiyebuV1Container')
    this.ershiyebuV1ContainerTop = eleTop?.top || 0
    uni.$emit('sticky-init-v2')
  },

  onPageScroll(data) {
    uni.$u.throttle(() => {
      if (data.scrollTop <= 20) {
        this.scrollTop = 0 + Math.random()
      } else {
        this.scrollTop = data.scrollTop + Math.random()
      }
    }, 10)
  },
  // 下拉刷新
  async onPullDownRefresh() {
    await this.getDataList()
    uni.stopPullDownRefresh()
  },
  // 上推加载
  async onReachBottom() {
    if (this.dataList.length < this.total) {
      this.getDataList(this.params.pageNo + 1)
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 150vh;
}

.placeholder {
  height: 520rpx;
}

.menu {
  display: flex;
  padding: 24rpx;
  background: #a5b6d1;

  .menu-item {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 68rpx;
    margin-right: 12rpx;
    background: rgba($color: #fff, $alpha: 0.4);
    border-radius: 8rpx;
    font-size: 24rpx;
    color: #313b55;

    &.active {
      background: linear-gradient(117deg, #fffefc 0%, #d7e0ff 100%);
      color: #3155a8;
    }

    &:last-of-type {
      margin-right: 0;
    }
  }
}

.case-list {
  display: flex;
  flex-wrap: wrap;
  padding: 0 24rpx 24rpx;

  .case-item {
    width: 50%;
    box-sizing: border-box;

    &:nth-of-type(odd) {
      padding-right: 12rpx;
    }

    &:nth-of-type(even) {
      padding-left: 12rpx;
    }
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
