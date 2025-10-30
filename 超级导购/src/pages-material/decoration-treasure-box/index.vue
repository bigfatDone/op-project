<template>
  <view class="pages__good-things op-flex op-flex-column">
    <div class="op-bg-fff op-p-x-lg op-p-t-30 op-flex op-flex-between" v-if="dataList && dataList.length > 1">
      <u-scroll-list :indicator="false">
        <view
          class="market-classify-menu-item"
          v-for="(item, index) in dataList"
          :key="index"
          :class="{ active: index === lv1Checked }"
          @click="dataListClick(item, index)"
        >
          {{ item.name }}
        </view>
      </u-scroll-list>
    </div>
    <view class="content op-height-100 op-flex-center">
      <view class="scenarioization-head">
        <view class="content-title op-flex op-flex-center" v-if="lv1CheckedName === '谈单'">
          <image mode="widthFix" :src="handlePath(tandanImg)" style="width: 69%"></image>
        </view>
        <view class="content-title op-flex op-flex-center" v-if="lv1CheckedName === '施工'">
          <image mode="widthFix" :src="handlePath(shigongImg)" style="width: 69%"></image>
        </view>
        <view class="content-title op-flex op-flex-center" v-if="lv1CheckedName === '工艺'">
          <image mode="widthFix" :src="handlePath(gongyiImg)" style="width: 69%"></image>
        </view>
        <u-line class="line"></u-line>
        <div class="scenarioization-tabs" v-if="lv2List && lv2List.length > 1">
          <scroll-view scroll-x="true" style="height: 65rpx" :scroll-left="scrollTop">
            <view class="scenarioization-tabs-scroll">
              <view class="head-reception" v-for="(item, index) in lv2List" :key="index">
                <view class="item" @click="lv2ListClick(item, index)" :class="{ active: index === lv2Checked }">
                  <view style="padding: 10rpx">{{ item.name }}</view>
                </view>
                <view class="triangle" v-if="index < lv2List.length - 1"></view>
              </view>
            </view>
          </scroll-view>
        </div>
      </view>

      <view class="op-flex-1 op-height-100 op-bg-fff" id="caseScrollList">
        <view v-show="mcsDataList && mcsDataList.length === 1">
          <DecorationArticleInfo
            ref="decorationArticleRef"
            :articleId="articleId"
            :categoryId="categoryId"
            :showNavbar="false"
          ></DecorationArticleInfo>
        </view>
        <view v-show="mcsDataList && mcsDataList.length > 1">
          <sl-b-case-scroll-list
            :loading="loading"
            :dataList="mcsDataList"
            :height="scrollHeight"
            @scrolltolower="reachBottom"
            :changeSort="changeSort"
          ></sl-b-case-scroll-list>
        </view>
        <view class="op-p-b-10" v-show="!mcsDataList.length">
          <u-empty mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { handlePath, getFlexPerchLength, btnCollector } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'
import DecorationArticleInfo from './detail.vue'
import { mapGetters } from 'vuex'
export default {
  components: { DecorationArticleInfo },
  data() {
    return {
      tandanImg: handlePath('/MTDS/sale-tool-frontend/images/decoration-treasure-box/tandan.png'),
      shigongImg: handlePath('/MTDS/sale-tool-frontend/images/decoration-treasure-box/shigongbiaozhun.png'),
      gongyiImg: handlePath('/MTDS/sale-tool-frontend/images/decoration-treasure-box/xijiegongyi.png'),
      DEFAULT_NO_DATA_IMAGE,
      scrollHeight: 'calc(100vh)',
      loading: '',
      dataList: [],
      nextDataList: [],
      lv1Checked: 0,
      lv2Checked: 0,
      lv1CheckedName: '谈单',
      scrollListHeight: '0',
      scrollTop: 0,
      bottom: 0,
      mcsDataList: [],
      mcsContent: {},
      categoryId: '',
      articleId: '',
      zhuangxiubaibaoxiangId: {
        UAT: '939936023159955458',
        PRO: '939591416921010180'
      },
      params: {
        keyWord: '',
        pageNo: 1,
        pageSize: 10,
        categoryId: '',
        orderBy: 'orderNo' // 同步mcs排序规则
      },
      articleInfo: {}
    }
  },
  computed: {
    ...mapGetters(['userInfo']),

    lv2List() {
      return this.nextDataList && this.nextDataList.length ? this.nextDataList : []
    }
  },
  methods: {
    getFlexPerchLength,
    handlePath(path, size = 512, flag = true) {
      return handlePath(path, size, flag)
    },
    async initData() {
      // 获取所有栏目ids和对应数据
      await this.getCatalogList()
      this.$nextTick(async () => {
        await this.getScrollHeight()
      })
    },
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '28rpx'
      if (str && str.length > 5) {
        fontSize = '26rpx'
      }
      if (str && str.length > 6) {
        fontSize = '24rpx'
      }
      return fontSize
    },
    biCollectFn() {
      btnCollector(`sale-tool-good-things-list-click`)
    },
    // 获取发现页所有栏目
    async getCatalogList() {
      try {
        const { status, data, message } = await this.$http('business/getTreeByRootId', {
          id: this.zhuangxiubaibaoxiangId[env.nodeEnvType]
        })
        if (!status) {
          this.$Toast(message || '目录获取失败')
          return
        }
        this.dataList = data.children
        this.dataListClick(this.dataList[0], 0)
      } catch (error) {
        throw new Error(error)
      }
    },
    // 返回顶部
    scrollToTop() {
      this.scrollTop = 0 + Math.random()
    },
    async dataListClick(item, index) {
      this.lv1Checked = index
      this.lv1CheckedName = item.name
      this.lv2Checked = 0
      this.nextDataList = item?.children || []
      this.categoryId = this.nextDataList[0].id
      this.params.categoryId = this.categoryId
      await this.getArticleDetailPage()
      this.scrollToTop()
    },
    async lv2ListClick(item, index) {
      this.lv2Checked = index
      this.categoryId = item.id
      this.params.categoryId = this.categoryId
      await this.getArticleDetailPage()
    },
    // 根据目录id获取数据
    async getArticleDetailPage(pageNo = 1) {
      if (this.loading === 'loading') {
        return
      }
      this.loading = 'loading'
      if (pageNo === 1) {
        this.mcsDataList = []
      }
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('material/getArticleDetailPage', {
          ...this.params
        })
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '列表获取失败')
          return
        }
        const list = (data.records || []).reduce((prev, next) => {
          prev.push({
            ...next,
            title: next.name || '',
            businessType: next.businessType,
            coverImg: next.url && this.handlePath(next.url),
            biType: 'material'
          })
          return prev
        }, [])
        this.total = data?.total || 0
        this.mcsDataList = pageNo === 1 ? list : this.mcsDataList.concat(list)
        this.loading = this.mcsDataList.length < this.total ? 'loadmore' : 'nomore'

        if (this.mcsDataList.length === 1) {
          this.articleId = this.mcsDataList[0].id
          this.$refs.decorationArticleRef.init(this.articleId)
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    reachBottom() {
      if (this.mcsDataList.length < this.total) {
        this.getArticleDetailPage()
      }
    },
    async getScrollHeight() {
      const caseScrollList = await this.$u.getRect('#caseScrollList')
      this.scrollHeight = `calc(100vh - ${caseScrollList.top}px)`
    }
  },

  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.loading = ''
    this.dataList = []
    this.getArticleDetailPage().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  async onLoad(query) {
    this.lv1Checked = 0
    await this.initData()
  }
}
</script>
<style lang="scss" scoped>
.pages__good-things {
  height: 100vh;
  box-sizing: border-box;
  background-color: #f1f3f5;
  .market-classify-menu-item {
    min-width: 205rpx;
    height: 64rpx;
    line-height: 64rpx;
    background-color: #f5f5f5;
    border-radius: 37px;
    margin-right: 17rpx;
    margin-left: 17rpx;
    font-size: 32rpx;
    font-weight: 400;
    color: #333;
    text-align: center;
    &.active {
      background-color: #4378ff;
      font-weight: 600;
      color: #fff;
      opacity: 0.9;
    }
  }
  .scenarioization-head {
    background-image: linear-gradient(102deg, #f1eeff 0%, #f4feff 46%, #e9f7ff 100%);
    .scenarioization-tabs {
      padding: 20rpx 0rpx 10rpx 10rpx;
    }
    .scenarioization-tabs-scroll {
      display: flex;
      flex-direction: row;
      align-items: center;
      white-space: nowrap;
    }
  }
  .head-reception {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 28rpx;
    font-weight: 400;
    color: #fff;
    .item {
      border-radius: 50px;
      margin: 0rpx 5rpx;
      background-color: #d6dfe5;
      color: #333333;
      text-align: center;
      min-width: 140rpx;
      white-space: nowrap;
    }
    .triangle {
      margin: 0 10rpx;
      width: 0;
      height: 0;
      border-left: 10rpx solid #d6dfe5;
      border-top: 10rpx solid transparent;
      border-bottom: 10rpx solid transparent;
    }
    .active {
      background-color: #4378ff;
      font-weight: 500;
      color: #fff;
      opacity: 0.8;
    }
  }

  .content {
    min-height: 0;
  }
  .content-title {
    padding: 16rpx 16rpx;
  }
}

.category-box {
  .category-title {
    padding: 24rpx 20rpx 0 20rpx;

    font-size: 28rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: bold;
    color: #333333;
    line-height: 40rpx;
  }
  .category-list {
    padding: 0 12rpx;
    margin-top: 12rpx;
    .category-li {
      width: 33%;
      text-align: center;
      margin-bottom: 20rpx;
      &.hide {
        background-color: transparent;
      }
      .name {
        width: 156rpx;
        line-height: 42rpx;
        font-size: 24rpx;
        font-weight: 500;
        color: #666;
        text-align: center;
        margin: 16rpx auto 0;
      }
    }
    .category-item {
      width: 156rpx;
      height: 156rpx;
      margin: 0 auto;
      // background-color: #f5f5f5;
      border: 1rpx solid #f5f5f5;
      overflow: hidden;
      border-radius: 6rpx;
    }
  }
}

.article {
  margin: 24rpx;

  .cover {
    height: 230rpx;
    border-radius: 16rpx;
    overflow: hidden;
  }

  .name {
    padding: 24rpx;
    font-size: 26rpx;
  }
}

.overflow-hidden {
  overflow: hidden;
}
</style>
