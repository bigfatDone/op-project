<template>
  <view class="pages-case__explosive-case">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view v-if="hotStyleList.length">
      <view class="hot-style">
        <view class="hot-style-title">热门风格</view>
        <scroll-view scroll-x="true" class="hot-style-scroll">
          <view
            v-for="(item, index) in hotStyleList"
            :key="item.id"
            class="hot-style-item op-flex-xy-center"
            :class="{ active: index === catalogIndexOne }"
            @click="clickStyle(index)"
          >
            <view class="hot-style-item-img">
              <sl-image-custom
                width="120rpx"
                height="120rpx"
                radius="120rpx"
                bgColor="transparent"
                :src="handlePath(item.picture, 120)"
              ></sl-image-custom>
            </view>
            <view class="hot-style-item-title">{{ item.name }}</view>
          </view>
        </scroll-view>
      </view>
      <view class="package-content" v-if="packageList.length">
        <view class="package-item" :class="{ 'op-m-t-lg': bIndex !== 0 }" v-for="(bItem, bIndex) in packageList" :key="bItem.id">
          <view class="package-item-title">{{ bItem.name }}</view>
          <view class="article-content">
            <view class="article-item" v-for="(cItem, cIndex) in bItem.articleList" :key="cItem.id" @click="clickArticle(cItem)">
              <view class="op-p-y-lg" v-if="cIndex !== 0">
                <view style="height: 1rpx; background: #efefef"></view>
              </view>
              <view class="op-flex-y-center" :class="{ 'op-m-t-lg': cIndex !== 0 }">
                <sl-image-custom
                  width="120rpx"
                  height="120rpx"
                  radius="120rpx"
                  bgColor="transparent"
                  :src="handlePath(cItem.coverImage, 120)"
                ></sl-image-custom>
                <view class="op-m-l-lg">
                  <view class="article-item-title">{{ cItem.title }}</view>
                  <view class="article-item-tag">{{ cItem.fengge }}</view>
                  <!-- <view class="article-item-eye">
                    <sl-icon
                      :label="handleCount(cItem.viewNum)"
                      labelPos="right"
                      labelSize="24rpx"
                      labelColor="#666"
                      name="icon-yincangjiage"
                      color="#666"
                      size="12"
                    ></sl-icon>
                  </view> -->
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
    <view v-if="!loading && !hotStyleList.length">
      <u-empty mode="list" :text="emptyText" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
    </view>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath, waitForUserInfo, handleCount } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'

// mcs - 目录 - 案例专区 - 爆款案例
const catalogIdConfig = {
  UAT: '994960432249405441',
  PRO: '995314405091942524'
}

export default {
  data() {
    return {
      // 默认占位图
      DEFAULT_NO_DATA_IMAGE: DEFAULT_NO_DATA_IMAGE,
      // 加载状态
      loading: true,
      // 目录ID
      categoryId: catalogIdConfig[env.nodeEnvType],
      hotStyleList: [],
      packageList: [],
      catalogIndexOne: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    handlePath,
    handleCount(viewNum) {
      return `浏览 ${handleCount(viewNum)}`
    },
    // 获取目录
    async getCatalogTreePerm() {
      if (!this.categoryId) {
        this.$Toast('请传入目录标识')
        return
      }
      this.loading = true
      const { status, data, message } = await this.$http('business/selectCatalogTreePerm', {
        id: this.categoryId,
        hostUserId: this.userInfo?.id
      })
      this.loading = false
      if (!status) {
        return this.$Toast(message || '目录获取失败')
      }
      this.hotStyleList = data?.children || []

      if (this.hotStyleList.length) {
        let _packageList = this.hotStyleList[this.catalogIndexOne].children || []
        _packageList = await Promise.all(
          _packageList.map(async (next) => {
            next.articleList = await this.getMaterialArticlePage(next.id)
            return next
          })
        )
        this.packageList = _packageList
      }
    },
    // 根据品类id获取文章内容
    async getMaterialArticlePage(catalogId) {
      if (!catalogId) {
        this.$Toast('数据获取失败')
        return []
      }
      const params = {
        searchType: 'mtds_superguide',
        catalogId
      }
      const { status, data, message } = await this.$http('business/selectArticlePage', params, { hasToast: false })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return []
      }

      return (data.records || []).map((item) => {
        const labelList = item?.labelList || []
        const fengge = labelList.find((x) => x.typeCode === 'fengge')
        item.fengge = fengge?.labelName || ''
        return item
      })
    },
    async clickStyle(index) {
      this.catalogIndexOne = index
      this.packageList = []
      if (this.hotStyleList.length) {
        let _packageList = this.hotStyleList[this.catalogIndexOne].children || []
        this.$showLoading('加载中...')
        _packageList = await Promise.all(
          _packageList.map(async (next) => {
            next.articleList = await this.getMaterialArticlePage(next.id)
            return next
          })
        )
        this.$hideLoading()
        this.packageList = _packageList
      }
    },
    async clickArticle(item) {
      const _caseId = item.id
      if (!_caseId) {
        this.$Toast(message || '不存在案例ID')
        return []
      }
      const { status, data: caseInfo, message } = await this.$http('case/getCaseDetailV2', { caseId: _caseId }, { loading: '获取案例中' })
      if (!status) {
        this.$Toast(message || '案例获取失败')
        return
      }
      if (!caseInfo.type) {
        this.$Toast('案例已下架或正在同步')
        return
      }
      this.$jumpTo({
        name: 'case-info',
        params: {
          caseId: caseInfo.id,
          businessType: caseInfo.type
        }
      })
    }
  },
  async onLoad() {
    await waitForUserInfo()
    this.getCatalogTreePerm()
  }
}
</script>

<style lang="scss" scoped>
.pages-case__explosive-case {
  .hot-style {
    background: #ffffff;
    border-radius: 0 0 36rpx 36rpx;
    padding: 24rpx 36rpx;
    .hot-style-title {
      font-weight: 600;
      font-size: 34rpx;
      color: #333333;
      padding: 22rpx 0;
    }
    .hot-style-scroll {
      flex: 1;
      display: flex;
      align-items: center;
      white-space: nowrap;
    }
    .hot-style-item {
      margin-right: 16rpx;
      display: inline-block;
      &.active {
        .hot-style-item-img {
          border: 4rpx solid #7199ff;
        }
        .hot-style-item-title {
          color: #4378ff;
        }
      }
    }
    .hot-style-item-img {
      width: 124rpx;
      height: 124rpx;
      box-sizing: border-box;
      border-radius: 124rpx;
      border: 4rpx solid transparent;
      overflow: hidden;
    }
    .hot-style-item-title {
      font-weight: 400;
      font-size: 24rpx;
      color: #333333;
      text-align: center;
      margin-top: 24rpx;
    }
  }
  .package-content {
    padding: 24rpx;
  }
  .package-item {
    padding: 24rpx;
    background: #fff;
    border-radius: 16rpx;
    .package-item-title {
      font-weight: 600;
      font-size: 34rpx;
      color: #333333;
      padding-bottom: 24rpx;
    }
  }
  .article-item {
    .article-item-title {
      font-weight: 500;
      font-size: 30rpx;
      color: #000000;
      line-height: 40rpx;
    }
    .article-item-tag {
      font-weight: 400;
      font-size: 24rpx;
      color: #d1ab64;
      line-height: 40rpx;
      padding: 8rpx 0 16rpx;
    }
  }
}
</style>
