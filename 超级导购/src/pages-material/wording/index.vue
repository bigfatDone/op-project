<template>
  <div class="op-full-page">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <!-- 我收藏的 & 新增话术 -->
    <div class="conditions-panel op-flex op-flex-y-center op-flex-around op-bg-fff">
      <view class="item" :class="[!isFavorite && 'active']" @click="toggleFavorite">沟通词库</view>
      <view class="item" :class="[isFavorite && 'active']" @click="toggleFavorite">我的收藏</view>
    </div>

    <!-- 搜索栏 -->
    <sl-search-with-category
      @categoryClick="belongTypeListShow = true"
      :categoryText="belongTypeText"
      placeholder="请输入搜索文本内容"
      v-model="params.content"
      @search="handleSearch"
    />
    <MarketClassifyMenu
      ref="MarketClassifyMenu"
      v-show="showMarketClassifyMenu"
      menuPermission="sale-tool-frontend/wording"
      emptyText="未配置事业线权限"
      clickCancel
      @change="handleMarketClassifyMenuChange"
      @ready="listInitScroll"
    ></MarketClassifyMenu>

    <div v-if="!isFavorite" class="action-btn" @click="goToPage('wording-edit', { callback: 'wordingListRefresh' })">新增话术</div>

    <u-picker
      :show="belongTypeListShow"
      :columns="belongTypeList"
      keyName="label"
      :closeOnClickOverlay="true"
      :immediateChange="true"
      @close="belongTypeListShow = false"
      @cancel="belongTypeListShow = false"
      @confirm="belongTypeListConfirm"
    ></u-picker>
    <!-- 内容部分 -->
    <div class="op-flex">
      <!-- 左边分类 -->
      <view class="page-left">
        <sl-scroll-view listId="wordingLabelList" ref="opScrollView">
          <LeftRadiusList
            slot="content"
            :list="labelList"
            autoClickFirst
            v-model="params.labelList"
            @change="getDataList(1)"
          ></LeftRadiusList>
        </sl-scroll-view>
      </view>
      <!-- 右边内容 -->
      <view class="op-flex-1 op-bg-fff">
        <sl-scroll-list
          listId="wordingList"
          :list="dataList"
          :total="total"
          @reachBottom="reachBottom"
          :loading="loadStatus"
          ref="opScrollList"
        >
          <view class="wording-list op-p-lg" v-if="dataList.length" slot="content">
            <view v-for="(item, index) in dataList" :key="index" class="item op-p-lg op-m-b-base">
              <div
                class="op-flex"
                @click="
                  goToPage('wording-detail', {
                    id: item.id,
                    callback: 'wordingListRefresh'
                  })
                "
              >
                <!-- <div class="iconfont icon-bendianli"></div> -->
                <div class="text-content op-flex-1">
                  <div class="theme" v-if="item.topic">{{ item.topic }}</div>
                  <div class="title">{{ item.content }}</div>
                  <div class="op-flex op-flex-y-center op-m-b-base op-font-24">
                    <div class="op-flex-1">
                      <!-- <u-tag :text="belongType[item.belongType]" mode="light" type="primary" size="mini" /> -->
                      <!-- <div class="tag">{{ belongType[item.belongType] }}</div> -->
                    </div>
                    <div class="count" v-if="item.belongType !== 'self'">
                      <span class="iconfont icon-liulan"></span>
                      {{ item.viewCount > 999 ? '999+' : item.viewCount || 0 }}
                    </div>
                    <div class="count" v-if="item.belongType !== 'self'">
                      <span class="iconfont icon-shoucang"></span>
                      {{ item.collectionCount > 999 ? '999+' : item.collectionCount || 0 }}
                    </div>
                  </div>
                </div>
              </div>
              <div class="action" v-if="!isSelectorPage">
                <div class="link" @click="toggleParam(item, 'collection')">
                  <span v-if="item.isCollection">已收藏</span>
                  <span v-else>收藏</span>
                </div>
                <div class="link" @click="toggleParam(item, 'top')">
                  <span v-if="item.isTop">已置顶</span>
                  <span v-else>置顶</span>
                </div>
                <div class="link" @click="handleCopy(item.content)">
                  <span>复制</span>
                </div>
                <!-- <div class="link" v-if="environmentInfo.isWeixin" @click="handleShareConfirm(item)">
                  <span>转发</span>
                </div> -->
                <div class="link" v-if="item.belongType === 'self'">
                  <span @click="handleDelete(item.id)">删除</span>
                </div>
              </div>
              <div class="action" v-else>
                <div
                  class="link"
                  @click="
                    goToPage('wording-edit', {
                      id: item.id,
                      isTemporary: true,
                      backToUrl: encodeURIComponent(backToUrl),
                      callback: 'temporaryEditCallback'
                    })
                  "
                >
                  <span>临时编辑</span>
                </div>
                <div class="link" @click="handleSubmit(item)">
                  <span>选择话术</span>
                </div>
              </div>
            </view>
          </view>
        </sl-scroll-list>
      </view>
    </div>
  </div>
</template>
<script>
import { mapActions, mapGetters } from 'vuex'
import { Toast, Confirm } from '@/utils/dialog'
import { handleCopy } from '@/utils/uniapi'
import MarketClassifyMenu from './components/market-classify-menu-with-data.vue'
import LeftRadiusList from './components/left-radius-list.vue'

export default {
  components: {
    LeftRadiusList,
    MarketClassifyMenu
  },
  data() {
    return {
      loadStatus: '',
      isLoadEnd: 0,
      isSelectorPage: false,
      isFavorite: false, // 是否收藏
      backToUrl: '', // 临时编辑完成跳转页面
      callback: 'wordingListSelect',
      // 加载更多
      total: 0,
      labelList: [],
      dataList: [],
      belongType: {
        oppein: '集团',
        market: '商场',
        self: '个人'
      },
      belongTypeListShow: false,
      params: {
        labelList: '',
        belongMarketClassify: '',
        content: '',
        belongType: '', // 话术归属
        pageNo: 1,
        pageSize: 10
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'environmentInfo']),
    showMarketClassifyMenu() {
      return !this.isFavorite && !['market', 'self'].includes(this.params.belongType)
    },
    belongTypeList() {
      return [
        [{ value: '', label: '全部' }].concat(Object.keys(this.belongType).map((key) => ({ value: key, label: this.belongType[key] })))
      ]
    },
    labelListIndex() {
      return this.labelList.findIndex((x) => x.value === this.params.labelList)
    },
    belongTypeText() {
      if (this.isFavorite) {
        return ''
      }
      return this.params.belongType ? `归属${this.belongType[this.params.belongType]}` : '话术归属'
    },
    userId() {
      return this?.userInfo?.id
    }
  },
  created() {
    this.initStart()
  },
  methods: {
    ...mapActions(['getDictSimple']),
    handleCopy,
    toggleFavorite() {
      this.isFavorite = !this.isFavorite
      if (this.isFavorite) {
        this.params.belongMarketClassify = ''
        this.params.belongType = ''
      } else {
        const ele = this.$refs.MarketClassifyMenu
        if (ele && ele.current > -1) {
          this.params.belongMarketClassify = ele.menuDataList[ele.current].param
        }
      }
      this.getDataList()
      this.listInitScroll()
    },
    handleMarketClassifyMenuChange({ item }) {
      if (!item) {
        this.params.belongMarketClassify = ''
      } else {
        this.params.belongMarketClassify = item.param
      }
      this.loadStatus = ''
      this.getDataList()
    },
    belongTypeListConfirm(e) {
      this.params.belongType = e.value[0].value
      if (['market', 'self'].includes(this.params.belongType)) {
        this.params.belongMarketClassify = ''
      }
      this.belongTypeListShow = false
      this.getDataList()
      this.listInitScroll()
    },
    async toggleParam(item, operateType) {
      const params = {
        salesLanguageId: item.id,
        userId: this.userId,
        operateType,
        isCollection: item.isCollection ? 1 : 0,
        isTop: item.isTop ? 1 : 0
      }
      switch (operateType) {
        case 'collection':
          params.isCollection = !item.isCollection ? 1 : 0
          break
        case 'top':
          params.isTop = !item.isTop ? 1 : 0
          break
        default:
      }
      const { status } = await this.$http('material/updateSalesLanguageView', params)
      if (status) {
        // Toast(`修改成功`)
        this.getDataList()
        operateType === 'collection' && uni.$emit('CollectDataChange')
      } else {
        Toast(`修改失败`)
      }
    },
    // 输入框搜索 change
    handleSearch(val) {
      this.params.labelList = ''
      this.params.content = val || ''
      this.loadStatus = 'loadmore'
      this.dataList = []
      this.getDataList()
    },
    // 删除
    handleDelete(id) {
      Confirm({
        title: '提示',
        content: '确定删除你的话术？',
        confirm: async () => {
          const { status } = await this.$http('material/deleteSalesLanguage', { id, pageType: 'sales' })
          if (status) {
            Toast(`删除成功`)
            this.getDataList()
            uni.$emit('CollectDataChange')
          } else {
            Toast(`删除失败`)
          }
        }
      })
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
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      this.loadStatus = 'loading'
      const params = {
        ...this.params,
        searchType: 'sales'
      }
      this.isFavorite && (params.isCollection = 1)
      const { status, data } = await this.$http('material/selectSalesLanguagePage', params)
      if (!status || !status) {
        this.loadStatus = 'error'
        return false
      }
      this.total = data.total
      const list = data.records
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loadStatus = 'success'
    },
    async getInfo(id) {
      const { status, data } = await this.$http('material/selectSalesLanguageInfo', { id })
      return status ? data : null
    },
    // async handleShareConfirm(item) {
    //   const rs = await this.getInfo(item.id)
    //   this.shareConfirm(rs || item)
    // },
    listInitScroll() {
      this.$nextTick(function () {
        this.$refs.opScrollView.initScroll()
        this.$refs.opScrollList.initScroll()
      })
    },
    goToPage(name, params) {
      this.$jumpTo({ name, params })
    },
    async initStart() {
      if (this.isLoadEnd) {
        return
      }

      const labelList = await this.getDictSimple({
        type: 'ROOT_MTDS_sales_language_label',
        restart: true
      })
      this.labelList = [{ label: '全部', value: '' }, ...labelList.filter((x) => !!x.effective)]

      this.loadStatus = ''
      this.dataList = []
      // await this.getDataList()
      this.listInitScroll()
      this.isLoadEnd = 1
    }
  },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.loadStatus = ''
    this.dataList = []
    this.getDataList().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  onLoad(query) {
    uni.$on('RefreshList', () => {
      this.getDataList(1)
    })
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.initStart()
  }
}
</script>

<style lang="scss" scoped>
.conditions-panel {
  height: 84rpx;
  .item {
    font-size: 34rpx;
    padding: 0 24rpx;
    height: 42rpx;
    line-height: 42rpx;
    color: #333;
    font-weight: 400;
    position: relative;
    // top: -6rpx;
    &.active {
      color: $u-type-primary;
      font-weight: 500;
      &:after {
        content: '';
        display: block;
        position: absolute;
        left: 50%;
        bottom: -15rpx;
        margin-left: -15rpx;
        width: 30rpx;
        height: 5rpx;
        background-color: $u-type-primary;
      }
    }
  }
}
.action-btn {
  position: fixed;
  bottom: 50rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 525rpx;
  height: 78rpx;
  line-height: 78rpx;
  border-radius: 37rpx;
  font-size: 30rpx;
  font-weight: 600;
  box-shadow: 0 8rpx 8rpx -2rpx rgba(67, 120, 255, 0.5);
  background-color: $u-type-primary;
  color: #fff;
  text-align: center;
  z-index: 90;
}

.page-left {
  width: 210rpx;
}

.wording-list .item {
  border-radius: $uni-border-radius-lg;
  border: 1rpx solid #eee;
  -moz-box-shadow: 0 0 5rpx $u-light-color;
  -webkit-box-shadow: 0 0 5rpx $u-light-color;
  box-shadow: 0 0 5rpx $u-light-color;
  .iconfont {
    margin-right: $uni-spacing-row-sm;
  }
  // .icon-bendianli {
  //   font-size: $uni-img-size-lg;
  //   margin-right: $uni-spacing-row-base;
  //   color: #3c9cff;
  // }
  .theme {
    font-size: 26rpx;
    color: $uni-text-color;
    font-weight: 700;
    padding-bottom: 14rpx;
  }
  .title {
    font-size: $uni-font-size-sm;
    color: $uni-text-color;
    margin-bottom: $uni-spacing-col-base;
    text-overflow: -o-ellipsis-lastline;
    word-break: break-all;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
  }

  .tag {
    display: inline-block;
    color: #ffffff;
    background-color: #3c9cff;
    border-width: 1px;
    border-color: #3c9cff;
    height: 22px;
    line-height: 22px;
    padding: 0 5px;
    border-radius: 3px;
  }

  .count {
    font-size: $uni-font-size-sm;
    color: $uni-text-color-grey;
    width: 120rpx;
  }

  // .icon-shoucang {
  //   font-size: 20rpx;
  // }
  // .icon-eye-open {
  //   font-size: 32rpx;
  // }
  .action {
    display: flex;
    font-size: $uni-font-size-sm;
    .link {
      text-align: center;
      flex: 1;
      color: $u-type-primary;
      span:active {
        opacity: 0.3;
      }
      // & + .link {
      //   border-left: 1px solid $uni-border-color;
      // }
    }
  }
}
</style>
