<!-- eslint-disable max-len -->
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
      type="dark"
    ></sl-navbar>
    <view id="ershiyebuV1Container" :style="containerStyle" class="container">
      <view class="placeholder" />
      <!-- 取消分页 一页展示所有数据 -->
      <sl-sticky-v2 :offsetTop="ershiyebuV1ContainerTop" :scrollTop="scrollTop" contentBgColor="transparent" fixedContentBgColor="#040000">
        <view class="menu">
          <scroll-view :scroll-x="true" style="width: 100%; white-space: nowrap">
            <view class="op-flex">
              <view
                v-for="item in pageMenuList"
                :key="item.page"
                :class="['menu-item', { active: item.page === pageMenuActive }]"
                @click="onMenuClick(item.page)"
              >
                {{ item.label }}
              </view>
            </view>
          </scroll-view>
        </view>
      </sl-sticky-v2>
      <view class="case-list">
        <view v-for="item in dataList" :key="item.id" class="case-item">
          <CaseItem :item="item" :activityCase="true" @onVote="onVote()" />
        </view>
      </view>
      <u-loadmore :status="loading" loading-text="努力加载中" loadmore-text="轻轻上拉" nomore-text="我是有底线的" bgColor="transparent" />
      <view class="copyright">
        <view class="title">— 主办单位 —</view>
        <view class="desc">欧派营销第二事业部、集团营销信息中心</view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import CaseItem from '@/components/business/case-scroll-list/item.vue'
import { getBoundingClientRect } from '@/utils/uniapi'
import { ACCESS_TOKEN } from '@/utils/_var'
import env from '@/utils/env'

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
        pageSize: 30,
        activityIds: '13'
      },
      dataList: [],
      total: 0,
      // 滚动距离
      scrollTop: 0,
      ershiyebuV1ContainerTop: 0,
      pageMenuList: [],
      pageMenuActive: 1
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission']),
    contentHeight() {
      return `calc(100vh - ${this.scrollTopHeight + 88}px)`
    },
    containerStyle() {
      const bgImage = `${env.ossUrl}/MTDS/sale-tool-frontend/images/case/activity-case/ershiyebu-v3.jpg`
      return `
        background: url('${bgImage}') no-repeat center top,
        linear-gradient(180deg, #040000 0%, #171717 100%) no-repeat center 396rpx;
        background-size: 100% auto, 100% 100%;;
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
      const curPage = this.pageMenuList[this.pageMenuActive - 1]
      params.lineId = curPage.lineId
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
          votePermission: !!next.voteOpen,
          coverHeight: '360rpx',
          coverMode: 'aspectFill',
          hasPanorama: false,
          showVote: true,
          voteCountStyle: 'color: #A47659',
          voteBtnStyle: 'background-image: linear-gradient(90deg, #E7AB87 1%, #472A17 100%);'
        })
        return prev
      }, [])
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    // 获奖案例线别查询
    async getCaseLine() {
      const { status, data, message } = await this.$http('case/prizeCaseLine', this.params, {
        loading: '请求数据中'
      })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.pageMenuList = (data || []).reduce((prev, next, index) => {
        prev.push({
          ...next,
          page: index + 1,
          lineId: next?.id,
          label: next.belongDepartmentName.replaceAll('营销中心', '')
        })
        return prev
      }, [])
    },
    onMenuClick(page) {
      if (page === this.pageMenuActive) {
        return
      }
      this.dataList = []
      this.pageMenuActive = page
      this.getDataList()

      uni.pageScrollTo({
        scrollTop: 0,
        duration: 500
      })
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
    await this.getCaseLine()
    if (this.pageMenuList.length) {
      await this.getDataList()
    }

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
  }
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 150vh;
}

.placeholder {
  height: 422rpx;
}

.menu {
  padding: 24rpx;

  .menu-item {
    margin-right: 12rpx;
    border-radius: 8px;
    font-size: 26rpx;
    text-align: center;
    background: #201814;
    border: 1px solid #614836;
    color: #dbd8d2;
    width: 128rpx;
    height: 68rpx;
    flex-shrink: 0;
    line-height: 68rpx;

    &.active {
      background-image: linear-gradient(117deg, #f4f1eb 0%, #cdad88 100%);
      color: #431f0b;
      font-weight: bold;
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
