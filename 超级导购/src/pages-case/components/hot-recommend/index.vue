<template>
  <view class="recommend" v-if="dataList.length">
    <view class="recommend-head">
      <view class="recommend-line"></view>
      <view class="recommend-text">猜你喜欢</view>
      <view class="recommend-line"></view>
    </view>
    <view class="case-list">
      <view class="waterfall flex" :style="{ padding: '0' }">
        <view class="waterfall-left" id="left" :style="{ 'margin-right': offsetW + 'rpx', width: waterfallWidth }">
          <AdvertisingBanner
            :advertisingBannerList="advertisingBannerList"
            :handleJumpTo="handleJumpTo"
            type="left"
            v-if="!businessType && list.length"
          ></AdvertisingBanner>
          <view style="width: 100%" v-for="(leftItem, leftIndex) in leftList" :key="leftIndex">
            <CaseItem :item="leftItem" type="left"></CaseItem>
          </view>
        </view>
        <view class="waterfall-right" id="right" :style="{ width: waterfallWidth }">
          <view style="width: 100%" v-for="(rightItem, rightIndex) in rightList" :key="rightIndex">
            <CaseItem :item="rightItem" type="right"></CaseItem>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
// 首页CMS内容管理
export const homeCmsManage = {
  // 头部轮播素材
  carousel: {
    websiteIds: {
      SIT: 'ae27c6a0aa9144469333ccae22aeb409',
      UAT: 'ae27c6a0aa9144469333ccae22aeb409',
      VER: 'e7dcd29c54994fd8b92c84f08dac20c8',
      PRO: '4e39046d294e49ca80ff77a542c93de5'
    },
    categoryIds: {
      SIT: '1583013129226559490',
      UAT: '1583013129226559490',
      VER: '1583013129226559490',
      // PRO: '1583414236272156673',
      // TODO 演示用临时的
      PRO: '1595022742305705986'
    }
  },
  // 案例模块广告轮播
  advertisingBanner: {
    websiteIds: {
      SIT: 'ae27c6a0aa9144469333ccae22aeb409',
      UAT: 'ae27c6a0aa9144469333ccae22aeb409',
      VER: 'e7dcd29c54994fd8b92c84f08dac20c8',
      PRO: '4e39046d294e49ca80ff77a542c93de5'
    },
    categoryIds: {
      SIT: '1593424311259299842',
      UAT: '1593424311259299842',
      VER: '1593424311259299842',
      PRO: '1595024157560483841'
    }
  }
}
import env from '@/utils/env'
import { mapGetters } from 'vuex'
import { handlePath, judgeRole, getRangArr } from '@/utils/tools'
import { ACCESS_TOKEN } from '@/utils/_var.js'
import { Confirm } from '@/utils/dialog'
import { toLoginPage } from '@/utils/uniapi.js'
import AdvertisingBanner from './advert'
import CaseItem from '@/components/business/case-scroll-list/item.vue'
export default {
  components: { AdvertisingBanner, CaseItem },
  props: {
    list: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      advertisingBannerList: [],
      businessType: '',
      loading: 'loadmore',
      dataList: [],
      leftList: [],
      rightList: [],
      offsetW: 24,
      timer: null
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    isLogined() {
      return this.userInfo && this.userInfo?.id
    },
    waterfallWidth() {
      return `calc(50% - ${this.offsetW / 2}rpx)`
    }
  },
  watch: {
    dataList(val) {
      // 数据追加，如果只是改变数据重新渲染，length长度一样，那么在这之前应该先调clear方法
      if (val.length > this.leftList.length + this.rightList.length) {
        this.pushQueue()
      } else if (!val.length) {
        this.clear()
      }
    }
  },
  methods: {
    async initData(type) {
      this.dataList = []
      this.businessType = type
      const apiType = {
        DESIGN_CASE: 'getGroupCase',
        LOCAL_CASE: 'getLocalCase',
        TEMPLATE_CASE: 'getTemplateCase',
        PRODUCT: 'getProduction',
        MATERIAL: 'getMaterial',
        BRAND_CULTURE: 'getBrandCulture',
        CERTIFICATE_MANUAL: 'getCertificateManual',
        CMS_VIDEO_RECOMMEND: 'getVideoRecommend'
      }
      if (!type) {
        this.getCaseDataList()
        this.getCmsAdvertising()
      } else {
        const api = apiType[type]
        await this[api]()
      }
    },
    // 获取热门案例列表数据
    async getCaseDataList(options = { loading: false }) {
      if (this.loading === 'loading') {
        return false
      }
      this.lockHomePageHeight = true
      this.loading = 'loading'
      const { status, data } = await this.$http(
        this.isLogined ? 'case/recommendCases' : 'case/anonymousRecommendCases',
        {
          pageSize: this.isLogined ? 60 : 10
        },
        {
          loading: options.loading
        }
      )
      clearTimeout(this.clearLock)
      this.clearLock = setTimeout(() => {
        this.lockHomePageHeight = false
      }, 2000)
      if (!status) {
        this.loading = 'nomore'
        return
      }
      const list = (data || []).reduce((prev, next) => {
        if (next?.deleted !== 1) {
          prev.push({
            ...next,
            image: next.coverImg,
            businessType: 'DESIGN_CASE'
          })
        }
        return prev
      }, [])
      this.dataList = list
      this.loading = 'nomore'
    },
    // 获取首页广告轮播数据
    async getCmsAdvertising() {
      try {
        // CMS环境配置
        const websiteIds = homeCmsManage.advertisingBanner.websiteIds
        const categoryIds = homeCmsManage.advertisingBanner.categoryIds
        const params = {
          infoType: 'info_article,info_vidio',
          pageNum: 1,
          pageSize: 20,
          searchKeyWords: '',
          categoryId: categoryIds[env.nodeEnvType],
          websiteId: websiteIds[env.nodeEnvType],
          liveStatus: '',
          isAnd: '1',
          sidx: '',
          sord: '',
          status: 1
        }
        const { status, data } = await this.$http('home/getCmsInfoPage', params, { hasToast: false })
        const records = data?.records || []
        if (!status || !records.length) {
          this.advertisingBannerList = [
            {
              imagePath: 'https://mtdsosscdn.oppein.com/CMS/Public/797552878378287104.jpg?x-oss-process=image/resize,w_1024'
            }
          ]
          return
        }
        this.advertisingBannerList = records.map((item) => {
          return { ...item, imagePath: handlePath(item.picture, '1024') }
        })
      } catch (error) {
        console.error('getCmsAdvertising error', error)
      }
    },
    // 跳转
    async handleJumpTo(item, type, params, jumpToType) {
      item.new = false
      if (!this.$storage.getItem(ACCESS_TOKEN)) {
        Confirm({
          content: '用户未登录，当前功能包含公司内部资料及核心功能仅限于欧派集团及经销商员工使用, 是否去登录？',
          confirmText: '前往登录',
          cancelText: '暂不登录',
          confirm: async () => {
            try {
              toLoginPage(true)
            } catch (error) {
              console.error('getDetail', error)
            }
          }
        })
        return
      }

      // 集团人员非营销线下的账号需要判断角色是否存在
      let result = false
      if (this.isGroupNotMarketingLine && item.role) {
        result = judgeRole(item.role)
      } else {
        result = true
      }
      if (!result) {
        this.$Toast('您暂无权限查看，请OA发送邮件给何运兰申请开通。')
        return
      }

      if (!item.routeName && !item.routePath) {
        console.error('handleJumpTo', '路由不存在')
        return
      }

      // H5嵌入跳转
      if (item.isH5) {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${item.routeName}`),
            title: item.title,
            opCollectId: item?.opCollectId || ''
          }
        })
        return
      }

      // 根据路由path跳转
      if (item.routePath) {
        this.$jumpTo({ url: item.routePath })
        return
      }

      // 根据路由name跳转
      this.$jumpTo({
        name: item.routeName,
        params,
        type: jumpToType
      })
    },
    // 精品案例
    async getGroupCase() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'DESIGN_CASE',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: !this.list.length ? 60 : 10,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      if (data.records && data.records.length) {
        this.$set(this, 'dataList', getRangArr(data.records, !this.list.length ? 60 : 10))
      }
    },
    // 本地案例
    async getLocalCase() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'LOCAL_CASE',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: !this.list.length ? 60 : 10,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      if (data.records && data.records.length) {
        this.$set(this, 'dataList', getRangArr(data.records, !this.list.length ? 60 : 10))
      }
    },
    // 样板案例
    async getTemplateCase() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'TEMPLATE_CASE',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: !this.list.length ? 60 : 10,
          tags: []
        },
        { loading: '请求数据中' }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      if (data.records && data.records.length) {
        this.$set(this, 'dataList', getRangArr(data.records, !this.list.length ? 60 : 10))
      }
    },
    // 产品
    async getProduction() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'PRODUCT',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: 10,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      if (data.records && data.records.length) {
        this.$set(this, 'dataList', getRangArr(data.records))
      }
    },
    //装修话题
    async getMaterial() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'MATERIAL',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: 10,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      if (data.records && data.records.length) {
        this.$set(this, 'dataList', getRangArr(data.records))
      }
    },
    // 品牌文化
    async getBrandCulture() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'BRAND_CULTURE',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: 10,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      if (data.records && data.records.length) {
        this.$set(this, 'dataList', getRangArr(data.records))
      }
    },
    // 证书手册
    async getCertificateManual() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'CERTIFICATE_MANUAL',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: 10,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      if (data.records && data.records.length) {
        this.$set(this, 'dataList', getRangArr(data.records))
      }
    },
    // 视频专区
    async getVideoRecommend() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'CMS_VIDEO_RECOMMEND',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: 10,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      if (data.records && data.records.length) {
        this.$set(this, 'dataList', getRangArr(data.records))
      }
    },

    // 清除数据，用于重新渲染
    clear() {
      this.leftList = []
      this.rightList = []
      this.current = 0
      clearTimeout(this.timer)
    },
    // 渲染队列
    pushQueue() {
      if (this.leftList.length + this.rightList.length >= this.dataList.length) {
        this.$emit('load', {
          total: this.current,
          leftList: this.leftList,
          rightList: this.rightList
        })
        return
      }
      this.timer && clearTimeout(this.timer)
      // 高度计算越精确 延时需要设置的值越高
      this.timer = setTimeout(() => {
        const query = uni.createSelectorQuery().in(this)
        query.select('#left').boundingClientRect()
        query.select('#right').boundingClientRect()
        query.exec((res) => {
          const leftHeight = res[0].height // 获取左边列表的高度
          const rightHeight = res[1].height // 获取右边列表的高度
          if (this.dataList.length) {
            leftHeight <= rightHeight ? this.leftList.push(this.dataList[this.current]) : this.rightList.push(this.dataList[this.current])
            this.current++
            this.pushQueue() // 执行下一个队列
          }
        })
      }, 100)
    }
  }
}
</script>

<style lang="scss" scope>
.recommend {
  padding: 36rpx 36rpx 300rpx 36rpx;
  .recommend-head {
    display: flex;
    align-items: center;
    justify-content: center;
    .recommend-line {
      width: 60rpx;
      height: 1rpx;
      border-bottom: 1rpx solid #d8d8d8;
    }
    .recommend-text {
      margin: 0 30rpx;
      font-size: 36rpx;
      font-weight: 500;
      color: #666;
    }
  }
  .case-list {
    margin-top: 36rpx;
  }
}

.waterfall {
  &.flex {
    display: flex;
    width: 100%;
    height: auto;
    box-sizing: border-box;
  }
  &-left,
  &-right {
    flex: 1;
    height: max-content;
  }
}
</style>
