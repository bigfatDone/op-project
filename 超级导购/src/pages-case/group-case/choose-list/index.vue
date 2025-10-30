<template>
  <view>
    <!-- 滚动列表模块 -->
    <sl-scroll-page
      :list="dataList"
      :total="total"
      @reachBottom="reachBottom"
      :loading="loading"
      ref="opScrollList"
      :customStyle="scrollStyle"
    >
      <view slot="head">
        <!-- 案例库筛选模块 -->
        <sl-search sl-search id="searchBox" @onSearch="onSearch" placeholder="请输入标题关键字"></sl-search>
        <CaseOrderbyScreen
          id="orderByScreen"
          :orderBy="params.orderBy"
          :total="total"
          :showRight="true"
          @orderByClick="orderByClick"
        ></CaseOrderbyScreen>
        <CaseTagScreen
          ref="tagScreenRef"
          @confirm="onConfirm"
          @showMoreChange="showMoreChange"
          :suspensionControl="suspensionControl"
        ></CaseTagScreen>
      </view>
      <view class="op-case-content" slot="content" v-if="dataList.length">
        <view class="op-case-content-box">
          <view v-for="(item, index) in dataList" :key="index" class="op-case-item" @click="onCheckedChange(item)">
            <view class="op-flex-xy-center">
              <view class="op-case-item-group" style="width: 80rpx; margin: 0" v-if="isChoose">
                <view class="op-case-item-checkbox op-flex-xy-center" :class="{ active: item.checked }">
                  <u-icon v-if="item.checked" name="checkbox-mark" color="#FFFFFF"></u-icon>
                </view>
              </view>
              <view class="op-case-item-head op-flex op-flex-1">
                <view class="op-case-item-image">
                  <sl-image
                    width="240rpx"
                    height="180rpx"
                    mode="widthFix"
                    radius="8rpx"
                    bg-color="d8d8d8"
                    lazyLoad
                    :src="handlePath(item.image)"
                  ></sl-image>
                </view>
                <view class="op-case-item-info" op-collect-id="op-case-detail">
                  <view class="op-case-item-info-name">
                    {{ item.title }}
                  </view>
                  <view class="op-case-item-info-enter op-flex op-flex-end op-flex-item-center" @click.stop="gotoDetail(item)">
                    <div>案例详情</div>
                    <u-icon name="arrow-right" size="20rpx" color="#4367ff"></u-icon>
                  </view>
                  <view class="op-case-item-footer">
                    <view class="op-case-item-footer-menu">
                      <u-icon
                        :label="handleCount(item.viewNum)"
                        labelPos="right"
                        labelSize="26rpx"
                        labelColor="#999"
                        name="eye"
                        color="#999"
                        size="15"
                      ></u-icon>
                    </view>
                    <view class="op-case-item-footer-menu" v-if="item.caseType !== 'localCase'">
                      <u-icon
                        :label="handleCount(item.praiseNum)"
                        labelPos="right"
                        labelSize="26rpx"
                        labelColor="#999"
                        name="heart"
                        color="#999"
                        size="15"
                      ></u-icon>
                    </view>
                  </view>
                </view>
              </view>
            </view>

            <u-line color="#dfdfdf" v-if="index < dataList.length - 1" />
          </view>
        </view>
      </view>
      <view slot="foot" class="op-choose-footer" @click="handlePostMessage">
        <view class="op-choose-footer-btn" v-if="isChoose && dataList.length">确定</view>
      </view>
    </sl-scroll-page>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { Toast } from '@/utils/dialog'
import { hideHeader, hideHeaderBackBtn, handlePath, handleCount } from '@/utils/tools'
import CaseTagScreen from '@/pages-case/components/case-tag-screen'
import CaseOrderbyScreen from '@/pages-case/components/case-orderby-screen'

export default {
  components: { CaseTagScreen, CaseOrderbyScreen },

  data() {
    return {
      isBack: 'yes', // 是否显示返回按钮 默认显示
      hideHead: null, // 是否隐藏导航栏 默认显示 yes
      autoBack: null, // 是否自动返回
      isMiniprogram: null, // 是否小程序中引入
      operationType: null, // 操作类型
      isMultiple: 'yes', // 是否多选
      fromApplication: '', // 引入场景。
      category: '', // 第三方引用传入品类 目前只有智能设计使用
      callback: 'chooseCaseCallback',
      loading: '',
      scrollStyle: {
        margin: '16rpx 24rpx',
        backgroundColor: '#fff',
        borderRadius: '12rpx'
      },
      total: 0,
      dataList: [],
      params: {
        caseType: 'DESIGN_CASE',
        searchType: '',
        marketCode: '',
        title: '',
        caseIds: '',
        tags: [],
        orderBy: '',
        scope: '',
        desc: true,
        pageNo: 1,
        pageSize: 30
      },
      suspensionControl: {
        show: false,
        style: ''
      },
      screenHeight: 0,
      disabledScroll: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo']),
    // 是否选择案例模式
    isChoose() {
      return !!(this.operationType === 'choose')
    }
  },
  watch: {
    // 控制页面滚动效果 比用class效果更好 不会导致top置顶问题
    disabledScroll: {
      deep: true,
      handler(value) {
        wx.setPageStyle({
          style: {
            overflow: value ? 'hidden' : 'unset'
          }
        })
      }
    }
  },
  methods: {
    handleCount,
    handlePath(src) {
      return handlePath(src, 720, true)
    },
    orderByClick(e) {
      this.params.orderBy = e.type
      this.getDataList()
    },
    // 重置搜索参数
    resetParams() {
      this.params = {
        caseType: 'DESIGN_CASE',
        searchType: '',
        marketCode: '',
        title: '',
        caseIds: '',
        tags: [],
        orderBy: '',
        scope: '',
        desc: true,
        pageNo: 1,
        pageSize: 30
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    async getTagList() {
      // this.$refs.tagScreenRef && this.$refs.tagScreenRef.handleComposeDelete()
      this.params.tags = []
      const params = {
        userType: 'B',
        businessType: this.params.caseType
      }
      const { status, data, message } = await this.$http('case/overallTagList', params)
      if (!status) {
        this.$Toast(message || '标签获取失败')
        return
      }

      await this.$refs.tagScreenRef.getCaseTags(data)
    },
    // 输入框搜索 change
    onSearch(val) {
      this.params.title = val
      this.loadStatus = 'loadmore'
      this.getDataList()
    },
    // 初始化加载
    async initStart() {
      this.dataList = []
      this.$refs.opScrollList && this.$refs.opScrollList.initScroll()
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])

      const params = this.$deepClone(this.params)
      params.scope = ''
      params.searchType = ''

      if (this.fromApplication === 'aiDesign') {
        if (this.category === 'category_chugui') {
          params.tags.push({ typeCode: 'media', code: 'aiDesign' })
          params.tags.push({ typeCode: 'category', code: this.category })
        } else {
          params.sources = ['CAXA', 'CAXA_MANUAL']
        }
        // if (this.category === 'category_chugui') {
        //   params.tags.push({ typeCode: 'media', code: 'aiDesign' })
        //   params.tags.push({ typeCode: 'category', code: this.category })
        // } else if (this.category === 'category_yigui') {
        //   params.tags.push({ typeCode: 'media', code: 'aiDesign' })
        //   params.source = ['CAXA','MTDS']
        // } else {
        //   params.tags.push({ typeCode: 'media', code: 'aiDesign' })
        // }
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http('case/getCaseListV2', params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loading = 'error'
        Toast(message || '数据获取失败')
        return
      }

      this.loading = 'success'
      const list = (data.records || []).reduce((prev, next) => {
        if (this.fromApplication === 'calling-card') {
          const CALLING_CARD_CASEIDS = this.$storage.getItem('CALLING_CARD_CASEIDS') || []
          if (!CALLING_CARD_CASEIDS.includes(next.id)) {
            prev.push({
              ...next,
              image: next.coverImg,
              checked: false,
              caseType: 'case'
            })
          }
        } else {
          prev.push({
            ...next,
            image: next.coverImg,
            checked: false,
            caseType: 'case'
          })
        }
        return prev
      }, [])
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
    },
    gotoDetail(item) {
      this.$jumpTo({
        name: 'case-info',
        params: {
          caseId: item.id
        }
      })
    },
    onConfirm(data) {
      const { caseTags, marketCode } = data
      const handleCaseTags = () => {
        return Object.keys(caseTags).reduce((prev, next) => {
          if (caseTags[next].length) {
            caseTags[next].forEach((item) => {
              prev.push({
                typeCode: next,
                code: item
              })
            })
          }
          return prev
        }, [])
      }
      this.params.tags = handleCaseTags()
      if (!this.params.caseType) {
        this.params.caseType = this.caseType
      }
      this.params.marketCode = marketCode || ''
      this.getDataList()
    },
    // 展示更多标签监听
    showMoreChange(val) {
      this.disabledScroll = val
    },
    // 下拉刷新触发对应组件的刷新事件
    pullDownRefresh() {
      this.dataList = []
      this.getDataList().finally(() => {
        uni.stopPullDownRefresh()
      })
    },
    clearSelect() {
      this.dataList.forEach((item) => {
        item.checked = false
      })
    },
    // 选择案例
    async onCheckedChange(item) {
      if (this.isMultiple !== 'yes') {
        this.clearSelect()
      }
      this.$set(item, 'checked', !item.checked)
    },
    // 点击确认发送消息
    async handlePostMessage() {
      const selectDataList = this.dataList.reduce((prev, next) => {
        if (next.checked) {
          prev.push({
            id: next.id,
            name: next.title,
            title: next.title,
            aiDesignId: next.aiDesignId,
            url: next.image,
            downloadNum: next.downloadNum,
            hasPanorama: next.hasPanorama,
            hasVideo: next.hasVideo,
            tagNames: next.tagNames
          })
        }
        return prev
      }, [])

      if (!selectDataList.length) {
        Toast('请选择数据')
        return
      }
      if (this.isMiniprogram === 'yes') {
        uni.$emit(this.callback, selectDataList)
        this.$storage.setItem('CALLING_CARD_CASEIDS', [])
        this.$back()
      } else if (window) {
        window.parent.postMessage(
          {
            data: {
              type: 'case',
              selectDataList: selectDataList
            }
          },
          '*'
        )
      } else {
        Toast('当前环境下不支持postMessage')
      }
    }
  },
  onLoad(options) {
    this.isBack = options.isBack || 'yes'
    this.fromApplication = options.fromApplication || ''
    this.category = options.category || ''
    this.hideHead = options.hideHead
    this.autoBack = options.autoBack
    this.isMiniprogram = options.isMiniprogram
    this.isMultiple = options.isMultiple || 'yes'
    this.operationType = options.operationType
    this.callback = options.callback || 'chooseCaseCallback'
    this.loading = ''
    this.$refs.tagScreenRef && this.$refs.tagScreenRef.handleComposeDeleteAll(false)
    this.getTagList()
    this.initStart()
    if (this.isBack === 'no') {
      hideHeaderBackBtn()
    }
    if (this.hideHead === 'yes') {
      hideHeader()
    }
  },
  // 下拉刷新
  onPullDownRefresh() {
    if (this.disabledScroll) {
      return
    }
    this.pullDownRefresh()
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
</style>
<style lang="scss" scoped>
.op-case-search {
  &-icon {
    font-size: 50rpx;
    font-weight: bold;
    color: #4367ff;
  }
}
.op-case-content-box {
  overflow: hidden;
}
.op-case-item {
  padding: 24rpx 24rpx 0;
  background-color: #fff;
  &-head {
    padding-bottom: 24rpx;
  }
  &-checkbox {
    width: 36rpx;
    height: 36rpx;
    background-color: transparent;
    border: 1px solid #c8c9cc;
    border-radius: 100%;
    &.active {
      background-color: #4367ff;
      border-color: #4367ff;
    }
  }
  &-info {
    padding-left: 24rpx;
    font-size: 30rpx;
    font-weight: 400;
    line-height: 42rpx;
    color: #333333;
    position: relative;
    width: 100%;
    &-name {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
    }
    &-enter {
      color: $main-color;
      font-size: 24rpx;
    }
  }
  &-footer {
    position: absolute;
    bottom: 0;
    left: 24rpx;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 28rpx;
    /deep/ .u-icon {
      margin-right: 6rpx;
    }
    &-menu {
      font-size: 24rpx;
      color: #333333;
      white-space: nowrap;
      /deep/ .u-icon {
        color: #444444;
        font-size: 24rpx;
        margin-right: 10rpx;
      }
    }
  }
}

.op-choose-footer {
  padding: 0 24rpx 12rpx;
  text-align: center;
  &-btn {
    color: #ffffff;
    border-color: #4367ff;
    background-color: #4367ff;
    height: 66rpx;
    line-height: 66rpx;
    font-size: 25rpx;
    font-weight: 400;
    border-radius: 5rpx;
  }
}
</style>
