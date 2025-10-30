<template>
  <view class="container">
    <sl-scroll-list
      ref="scrollList"
      :list="dataList"
      :total="total"
      :loading="loading"
      @reachBottom="reachBottom"
      :customStyle="scrollStyle"
      :scrollTop="scrollToTop"
    >
      <template slot="content" v-if="dataList.length">
        <GroupItem
          v-for="(item, index) in dataList"
          :key="item.id"
          :id="`article-${item.id}`"
          :item="item"
          :index="index"
          :onlyOboLi="onlyOboLi"
          :ucMpCodeUrl="ucMpCodeUrl"
          :iHomeMpCodeUrl="iHomeMpCodeUrl"
        ></GroupItem>
      </template>
    </sl-scroll-list>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePathV2 } from '@/utils/tools'
import env from '@/utils/env'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import { isImage, isVideo } from '@/utils/tools'
import GroupItem from './components/group-item.vue'
export default {
  components: { GroupItem },
  props: {
    scrollTop: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,

      catalog: {},
      catalogId: '',
      // 消费者小程序码
      ucMpCodeUrl: '',
      // iHome小程序码
      iHomeMpCodeUrl: '',
      articleId: '',

      dataList: [],
      total: 0,
      loading: 'success',
      params: {
        articleStatus: 'published',
        searchType: 'mtds_superguide',
        collected: true,
        sortList: [
          {
            col: 'is_top',
            desc: true
          },
          {
            col: 'publish_dt',
            desc: true
          }
        ],
        searchKeyword: '',
        catalogId: '',
        pageNo: 1,
        pageSize: 5
      },
      callingCardInfo: null,
      scrollToTop: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    scrollStyle() {
      return { height: `calc(100vh)` }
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
    },
    // 只存在欧铂丽事业线
    onlyOboLi() {
      return this.belongMarketClassifyList.length === 1 && this.belongMarketClassifyList.includes('OB-OBL1')
    }
  },
  methods: {
    isImage,
    isVideo,
    handlePathV2(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    handleStarClick(index) {
      this.$set(this.dataList[index], 'isStar', !this.dataList[index].isStar)
    },
    copyLink(item) {
      uni.setClipboardData({
        data: item.content.materialContent + item.content.materialUrl
      })
    },
    replaceContent(str) {
      return str.replace(/(\r\n)|(\n)/g, '<br>')
    },
    handleShowMore(item) {
      item.isMore = !item.isMore
    },
    downloadImage(item) {
      if (!item.content.imageVideoList) {
        return
      }
      const imageList =
        item.content &&
        item.content.imageVideoList.map((image) => {
          return image.ossKey
        })
      const _downloadIVMpCodeUrl = this.onlyOboLi ? this.iHomeMpCodeUrl : this.ucMpCodeUrl
      this.$storage.setItem('downloadIVMpCodeUrl', _downloadIVMpCodeUrl)
      this.$storage.setItem('downloadIV', [...new Set(imageList)])
      this.$jumpTo({
        name: 'download-image-video',
        params: {
          biType: 'group-info'
        }
      })
    },
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      if (!this.params.catalogId) {
        return
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('business/selectArticlePage', {
          ...this.params
        })
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '列表获取失败')
          return
        }
        if (!data.records.length) {
          this.dataList = []
        } else {
          const ids = []
          const records = data.records.map((item) => {
            item.content = item.content && JSON.parse(item.content)
            if (item.content?.imageVideoList) {
              item.content.imageList = item.content.imageVideoList
                .filter((items) => {
                  return isImage(items.ossKey)
                })
                .map((items) => {
                  return items.ossKey
                })
              item.content.videoList = item.content.imageVideoList
                .filter((items) => {
                  return isVideo(items.ossKey)
                })
                .map((items) => {
                  return items.ossKey
                })
            }
            ids.push(item.id)
            return item
          })
          this.dataList = pageNo === 1 ? records : this.dataList.concat(records)
          // 增加流量量
          ids.length && this.saveBehavior(ids)
          if (this.articleId) {
            setTimeout(() => {
              this.scrollToArticle()
            }, 500)
          }
        }
        this.total = data.total
      } catch (error) {
        throw new Error(error)
      }
    },
    getTagList(item) {
      const tagList = item?.tagList?.length ? item?.tagList || [] : item?.labelList || []
      return tagList.reduce((prev, next) => {
        next.tagValue = next?.tagValue || next?.labelName || ''
        prev.push(next)
        return prev
      }, [])
    },
    // 上报浏览行为
    async saveBehavior(ids) {
      try {
        const { status, message } = await this.$http('business/saveBehavior', {
          businessType: 'cms_article',
          businessIdList: ids,
          actionType: 'view',
          appType: 'C',
          appCode: env.appCode,
          subAppCode: env.subAppCode
        })
        if (!status) {
          this.$Toast(message)
          return
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    reachBottom() {
      this.getDataList(this.params.pageNo + 1)
    },
    async initData(params = null) {
      this.params.catalogId = this.catalogId
      if (params) {
        Object.keys(params).forEach((key) => {
          this.params[key] = params[key]
        })
      }
      await this.getDataList()
    },
    async scrollToArticle() {
      const query = uni.createSelectorQuery().in(this)
      query.select(`#article-${this.articleId}`).boundingClientRect()
      query.selectViewport().scrollOffset()
      query.exec((res) => {
        if (res[0]) {
          this.scrollToTop = res[0].top - parseInt(this.scrollTop.slice(0, -2))
        }
      })
    }
  },
  // 下拉刷新
  onPullDownRefresh() {
    console.log('onPullDownRefresh')
    uni.showLoading({ title: 'loading...' })
    // 获取数据
    this.initData()
    uni.stopPullDownRefresh()
    uni.hideLoading()
  },
  onLoad(query) {
    if (query.catalogId) {
      this.catalogId = query.catalogId
    }
    if (query.articleId) {
      this.articleId = query.articleId
    }
    if (query.catalog) {
      this.catalog = query.catalog
    }
    if (query.ucMpCodeUrl) {
      this.ucMpCodeUrl = query.ucMpCodeUrl
    }
    if (query.iHomeMpCodeUrl) {
      this.iHomeMpCodeUrl = query.iHomeMpCodeUrl
    }
    this.initData()
    uni.$on('update-collection', (item, index) => {
      this.initData()
    })
  },
  onUnmounted() {
    // uni.$off('update-group-info')
  }
}
</script>

<style>
page {
  background-color: #fff;
}
</style>
