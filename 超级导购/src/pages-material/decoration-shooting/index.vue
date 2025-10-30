<template>
  <div class="op-full-page">
    <!-- 搜索栏 -->
    <view class="op-bg-fff">
      <sl-search
        bgColor="#f1f3f4"
        placeholder="输入关键字搜索"
        v-model="params.wechatContent"
        @onSearch="handleSearch"
        @onBlur="handleSearch"
        clearable
      />
    </view>
    <view class="op-m-b-20">
      <view class="orderby-list op-bg-fff">
        <view class="op-flex op-flex-around op-p-t-10">
          <view class="op-flex-2 op-flex">
            <view
              v-for="(item, index) in tabList"
              :key="item.value"
              class="orderby-li orderby-li-bold"
              @click="chooseOrderby(item, index, 'tab')"
              :class="tabCurrent === index ? 'op-color-main' : ''"
            >
              {{ item.name }}
            </view>
          </view>
          <view class="op-flex-1 op-flex op-flex-end op-flex-xy-center">
            <view
              v-for="(item, index) in mediaList"
              :key="item.value"
              class="op-flex op-flex-xy-center orderby-li"
              :class="{ 'op-p-r-20 orderby-li-border': index === 0, 'op-p-l-20': index === 1, 'op-color-main': mediaCurrent === index }"
              @click="chooseOrderby(item, index, 'media')"
            >
              <i class="iconfont" :class="item.icon" :style="{ fontSize: item.size + 'px' }"></i>
              {{ item.name }}
            </view>
            <view class="op-p-l-40" @click="categoryFilterShow = !categoryFilterShow">
              <sl-icon name="icon-shaixuan1" v-if="!categoryFilterShow"></sl-icon>
              <u-icon name="arrow-down" v-else></u-icon>
            </view>
          </view>
        </view>
      </view>
      <view v-show="categoryFilterShow">
        <CategoryFilter :currentBrand="currentBrand" @confirm="onConfirm"></CategoryFilter>
      </view>
    </view>

    <sl-scroll-list
      listId="momentsList"
      :list="dataList"
      :total="total"
      @reachBottom="reachBottom"
      :loading="loadStatus"
      :maxCount="9999"
      ref="opScrollList"
    >
      <view class="moments-list" v-if="dataList.length" slot="content">
        <template v-if="!dataList.length">
          <u-empty mode="list" text="抱歉，暂无相关数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </template>
        <view v-for="(item, index) in dataList" :key="index" class="item op-p-lg op-m-b-base op-bg-fff">
          <div class="head-panel op-flex op-flex-xy-center op-m-b-lg" @click="gotoDetail(item)">
            <div class="avatar op-m-r-lg">
              <sl-image-custom
                width="80rpx"
                height="80rpx"
                :src="dealTitle(item) ? handlePath(dealTitle(item).logo) : defaultHead"
                bgColor="transparent"
                :showLoading="false"
                :showError="false"
              ></sl-image-custom>
            </div>
            <div class="info-panel op-flex-1 op-m-r-lg">
              <div class="title">{{ dealTitle(item) ? dealTitle(item).title : '' }}</div>
            </div>
            <div class="info-panel-title op-flex op-flex-xy-center">
              <span>详情</span>
              <view class="info-panel-title-icon">
                <u-icon name="arrow-right" color="#999" size="28rpx"></u-icon>
              </view>
            </div>
          </div>
          <div class="op-p-b-20 content-title op-flex op-flex-between">
            <view
              class="title"
              :style="{ '-webkit-line-clamp': item.isMore ? 5 : 100 }"
              v-if="item.content.materialContent"
              v-html="replaceContent(item.content.materialContent)"
            ></view>
            <view class="copy-box op-flex">
              <text class="copy-btn" v-if="item.content.materialContent" @click="$copyText(item.content.materialContent, '文案')">
                复制
              </text>
              <text
                class="copy-btn"
                v-if="item.content && item.content.imageVideoList && item.content.imageVideoList.length"
                @click="downloadImage(item)"
              >
                下载
              </text>
            </view>
          </div>

          <template v-if="item.content && item.content.imageVideoList && item.content.imageVideoList.length">
            <MomentsPictures
              biType="moments-list"
              :previewImages="item.content.imageVideoList"
              :coverImage="item.coverImage"
            ></MomentsPictures>
          </template>
          <view class="op-flex op-flex-around">
            <div class="location op-flex-6 op-flex op-flex-y-center">
              <template v-if="item.content && item.content.locationInfo && item.content.locationInfo.address">
                <u-icon name="map-fill" size="24rpx" color="#999"></u-icon>
                <span class="op-m-l-10">{{ item.content.locationInfo.address }}</span>
              </template>
            </div>
            <div class="foot-panel op-flex-1 op-flex op-flex-xy-center op-flex-end op-p-l-20">
              <u-icon name="heart-fill" :color="item.isPraise ? '#EB6253' : ''" size="28rpx" @click="upvote(item, index)"></u-icon>
              <div class="praise">{{ item.praiseCount }}</div>
            </div>
          </view>
        </view>
      </view>
    </sl-scroll-list>
    <FindpageSharePopup :shareData="shareData"></FindpageSharePopup>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath, btnCollector, isImage, isVideo, isJSON, getQrCodeCreate } from '@/utils/tools'
import { DEFAULT_HEAD } from '@/utils/_var'
import env from '@/utils/env'

import MomentsPictures from './components/moments-pictures.vue'
import CategoryFilter from './components/category-filter.vue'
import FindpageSharePopup from '@/root-components/findpage-share-popup'

export default {
  components: {
    CategoryFilter,
    MomentsPictures,
    FindpageSharePopup
  },
  data() {
    return {
      tabList: [
        { name: '最新', value: 'lastUpdateTime' },
        { name: '最热', value: 'hot' }
      ],
      mediaList: [
        { name: '视频', value: 'ShiPin', icon: 'icon-shipin1', size: 14 },
        { name: '图文', value: 'TuPian', icon: 'icon-tuwen', size: 14 }
      ],
      tabCurrent: 0,
      mediaCurrent: -1,
      defaultHead: DEFAULT_HEAD,
      loadStatus: '',
      // 加载更多
      total: 0,
      dataList: [],
      params: {
        articleStatus: 'published',
        searchType: 'mtds_superguide',
        sortList: [
          {
            col: 'publish_dt',
            desc: true
          }
        ],
        wechatContent: '',
        tagBrandList: [],
        tagCategoryList: '',
        pageNo: 1,
        pageSize: 10,
        catalogIdList: [],
        tagList: ''
      },
      categoryFilterShow: false,
      currentBrand: '',
      // 小程序二维码
      mpCodeUrl: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    shareData() {
      return {
        fromFindpageToModule: 'decoration-shooting',
        isOboli: this.currentBrand === 'brand_oboli' ? 'yes' : '',
        isOboni: this.currentBrand === 'brand_oboni' ? 'yes' : '',
        brand: this.currentBrand
      }
    }
  },
  mounted() {
    this.$nextTick(() => {
      if (this.$refs.opScrollList) {
        this.$refs.opScrollList.scrollListHeight = '84vh'
      }
    })
  },
  methods: {
    handlePath,
    gotoDetail(item) {
      btnCollector(`sale-tooldecoration-shooting-list-click`)
      this.$jumpTo({ name: 'decoration-shooting-detail', params: { articleId: item?.id || '' } })
    },
    replaceContent(str) {
      return str.replace(/(\r\n)|(\n)/g, '<br>')
    },
    // 初始化小程序二维码
    async initMpCodeUrl() {
      const qrcodeRes = await getQrCodeCreate(this.shareData)
      if (qrcodeRes.qrcodeUrl) {
        this.mpCodeUrl = qrcodeRes.qrcodeUrl
      }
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
      this.$storage.setItem('downloadIVMpCodeUrl', this.mpCodeUrl)
      this.$storage.setItem('downloadIV', [...new Set(imageList)])
      this.$jumpTo({
        name: 'download-image-video',
        params: {
          biType: 'group-info'
        }
      })
    },
    // 输入框搜索 change
    handleSearch(val) {
      this.params.wechatContent = val || ''
      this.loadStatus = 'loadmore'
      this.dataList = []
      this.getDataList()
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    async getDataList(pageNo = 1) {
      if (this.loadStatus === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.params.pageNo = pageNo
      this.loadStatus = 'loading'
      const { status, data } = await this.$http('business/selectArticlePage', this.params)
      if (!status || !data) {
        this.loadStatus = 'error'
        return false
      }
      this.total = data.total
      const list = data.records.map((item) => {
        item.content = isJSON(item?.content) ? JSON.parse(item?.content || '{}') : {}
        const _imageVideoList = item.content?.imageVideoList || []
        const { imageList, videoList } = _imageVideoList.reduce(
          (prev, next) => {
            const _ossKey = next.ossKey
            if (isImage(_ossKey)) {
              prev.imageList.push(_ossKey)
            } else if (isVideo(_ossKey)) {
              prev.videoList.push(_ossKey)
            }
            return prev
          },
          { imageList: [], videoList: [] }
        )
        item.content.imageList = imageList
        item.content.videoList = videoList
        item.tagCodeList = item.labelList.map((tag) => {
          return tag.labelCode
        })
        return item
      })
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loadStatus = 'success'
    },
    chooseOrderby(item, index, type) {
      if (type === 'media') {
        if (this.mediaCurrent === index) {
          this.mediaCurrent = -1
          this.params.tagList = ''
        } else {
          this.mediaCurrent = index
          this.params.tagList = item.value
        }
      } else {
        this.tabCurrent = index
        if (index === 1) {
          this.params.sortList = [
            {
              col: 'praise_count',
              desc: true
            },
            {
              col: 'publish_dt',
              desc: true
            }
          ]
        } else {
          this.params.sortList = [
            {
              col: 'publish_dt',
              desc: true
            }
          ]
        }
      }
      this.getDataList(1)
    },
    // 点赞
    upvote(item, index) {
      if (!item.isPraise) {
        item.praiseCount += 1
        this.behaviorCreate(item)
        item.isPraise = true
        this.$set(this.dataList, index, item)
      } else {
        item.praiseCount -= 1
        item.isPraise = false
        this.$set(this.dataList, index, item)
        this.behaviorCancel(item)
      }
    },
    async behaviorCreate(item) {
      const { status, message } = await this.$http('business/saveBehavior', {
        businessType: 'cms_article',
        businessid: item?.id,
        actionType: 'praise',
        appType: 'C',
        appCode: env.appCode,
        subAppCode: env.subAppCode
      })
      if (!status) {
        this.$Toast(message)
        return
      }
    },
    async behaviorCancel(item) {
      const { status, message } = await this.$http('business/cancelBehavior', {
        businessType: 'cms_article',
        businessid: item?.id,
        actionType: 'praise',
        appType: 'C',
        appCode: env.appCode,
        subAppCode: env.subAppCode
      })
      if (!status) {
        this.$Toast(message)
        return
      }
    },
    async onConfirm({ data }) {
      this.params.catalogIdList = data?.catalogIdList || []
      this.currentBrand = data?.expandInfo?.brand || data?.mark
      await this.initMpCodeUrl()
      this.getDataList(1)
    },
    dealTitle(obj) {
      const list = [
        {
          title: obj.catalogIds === '"992184663266406523"' || obj.catalogName === '软装' ? '欧派整家软装' : '欧派高颜整家定制',
          brand: 'brand_oppein',
          logo: 'miniprogram/userCenter/logo/oppein.png'
        },
        { title: '欧铂丽轻奢全案定制', brand: 'brand_oboli', logo: 'miniprogram/userCenter/logo/oboli.png' },
        { title: '欧铂尼整体家居', brand: 'brand_oboni', logo: 'miniprogram/userCenter/logo/oboni.png' },
        { title: '整装大家居', brand: 'brand_baunis', logo: 'miniprogram/userCenter/logo/baunis.png' },
        { title: '整装大家居', brand: 'brand_baunis_starhomes', logo: 'miniprogram/userCenter/logo/baunis.png' },
        { title: '意大利整体家居', brand: 'brand_miform', logo: 'miniprogram/userCenter/logo/miform.png' }
      ]
      const _tagCodeList = obj?.tagCodeList || []
      return (
        list.find((item) => _tagCodeList.includes(item.brand)) || {
          title: '欧派高颜整家定制',
          brand: 'brand_oppein',
          logo: 'miniprogram/userCenter/logo/oppein.png'
        }
      )
    }
  },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.loadStatus = 'loadmore'
    this.dataList = []
    this.getDataList().finally(() => {
      uni.stopPullDownRefresh()
    })
  },

  async onLoad(query) {
    this.currentBrand = query?.brand
    setTimeout(() => {
      if (query?.from === 'findpage' && query?.toId) {
        this.$jumpTo({
          name: 'decoration-shooting-detail',
          params: {
            biType: 'cms_article',
            businessType: 'cms_article',
            articleId: query.toId,
            marketClassify: query?.marketClassify || ''
          }
        })
      }
    }, 800)
  }
}
</script>

<style lang="scss" scoped>
.moments-list .item {
  .avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 48rpx;
    background-color: #eee;
    overflow: hidden;
    border: 1px solid #eee;
  }
  .title {
    font-size: 30rpx;
    line-height: 40rpx;
    font-weight: 600;
    color: #0b0f23;
  }
  .location {
    font-size: 24rpx;
    color: #666666;
    line-height: 32rpx;
  }
  .info-panel-title {
    word-wrap: none;
    font-size: 28rpx;
    font-weight: 400;
    color: #666666;
    &-icon {
      padding-top: 5rpx;
    }
  }
  .content-title {
    .copy-box {
      width: 120rpx;
      display: flex;
      align-items: flex-end;
      flex-direction: column;
      .copy-btn {
        margin-bottom: 16rpx;
        width: 96rpx;
        height: 50rpx;
        line-height: 50rpx;
        text-align: center;
        font-size: 24rpx;
        font-weight: 400;
        color: #fff;
        background: #4378ff;
        border-radius: 6rpx;
      }
      .more-btn {
        color: #4378ff;
        font-size: 22rpx;
        padding-left: 20rpx;
        align-self: flex-start;
      }
    }
  }
  .foot-panel {
    font-size: 28rpx;
    color: #666666;
    line-height: 33rpx;
    .praise {
      padding-left: 4rpx;
    }
  }
}

.orderby-list {
  padding: 0 24rpx 20rpx 24rpx;
  .orderby-li {
    min-width: 96rpx;
    text-align: center;
    font-size: 28rpx;
    color: #333;
    &-border {
      border-right: 1px solid #d1d1d1;
      height: 24rpx;
    }
    &-bold {
      font-weight: 600;
    }
    &:nth-of-type(even) {
      padding-left: 20rpx;
    }
    .iconfont {
      color: #333;
      padding-right: 5rpx;
    }
    &.op-color-main {
      color: #4378ff !important;
      .iconfont {
        color: #4d7ef2 !important;
      }
    }
  }
}
</style>
