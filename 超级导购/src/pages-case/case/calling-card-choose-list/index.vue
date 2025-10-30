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
        <div class="op-bg-fff op-flex-xy-center">
          <u-tabs :list="tabs" lineColor="#4367ff" @click="caseTabClick"></u-tabs>
        </div>

        <!-- 案例库筛选模块 -->
        <sl-search-with-category
          biType="choose-case"
          :categoryText="categoryText"
          placeholder="输入关键字搜索"
          @categoryClick="searchCategoryClick"
          v-model="params.title"
          @search="handleSearch"
          clearable
        />

        <u-picker
          :show="showPicker"
          keyName="name"
          :columns="[caseTypeTabs]"
          @confirm="pickerConfirm"
          @cancel="showPicker = false"
          :immediateChange="true"
        ></u-picker>
        <CaseOrderbyScreen :orderBy="params.orderBy" :total="total" :showRight="true" @orderByClick="orderByClick"></CaseOrderbyScreen>
        <CaseTagScreen
          ref="tagScreenRef"
          @confirm="onConfirm"
          :suspensionControl="suspensionControl"
          :tabsBoxHeight="tabsBoxHeight"
          :businessType="businessType"
        ></CaseTagScreen>
      </view>
      <view class="op-case-content" slot="content" v-if="dataList.length">
        <view class="op-case-content-box">
          <view v-for="(item, index) in dataList" :key="index" class="op-case-item op-flex">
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
            <view class="op-case-item-info op-flex-column op-flex-between">
              <view class="op-nowrap-2">{{ item.title }}</view>
              <view class="op-flex op-flex-between">
                <u-icon
                  :label="handleCount(item.viewNum)"
                  labelPos="right"
                  labelSize="26rpx"
                  labelColor="#999"
                  name="eye"
                  color="#999"
                  size="15"
                ></u-icon>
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
            <div class="op-flex-column op-flex-xy-center op-m-l-lg">
              <div v-if="item.checked" class="op-m-b-base op-font-sm op-color-main">已关联</div>
              <u-button size="mini" type="primary" @click="onCheckedChange(item)">{{ item.checked ? '取消关联' : '关联' }}</u-button>
            </div>
          </view>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>
<script>
// ps: 选择名片关联的案例专用页面
import { mapGetters, mapActions } from 'vuex'
import { Toast } from '@/utils/dialog'
import { handlePath, deepClone, handleCount } from '@/utils/tools'
import CaseTagScreen from '@/pages-case/components/case-tag-screen'
import CaseOrderbyScreen from '@/pages-case/components/case-orderby-screen'
export default {
  components: { CaseTagScreen, CaseOrderbyScreen },
  data() {
    return {
      tabs: [
        { name: '总部展厅', caseType: 'TEMPLATE_CASE' },
        { name: '精品', caseType: 'DESIGN_CASE' },
        { name: '本地', caseType: 'LOCAL_CASE', scope: 'org' }
      ],
      callback: 'chooseCaseCallback',
      loading: '',
      scrollStyle: {
        margin: '16rpx 24rpx',
        backgroundColor: '#fff',
        borderRadius: '12rpx'
      },
      showPicker: false,
      caseTypeTabs: [
        { name: '商场', scope: 'org' },
        { name: '门店', scope: 'shop' },
        { name: '我的', scope: 'self' }
      ],
      total: 0,
      dataList: [],
      params: {
        caseType: 'DESIGN_CASE',
        marketCode: '',
        title: '',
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
      }
    }
  },
  computed: {
    ...mapGetters(['location', 'chooseLocation', 'userInfo', 'systemInfo']),
    categoryText() {
      if (this.params.caseType === 'LOCAL_CASE') {
        // 本地案例显示
        const { name } = this.caseTypeTabs.find((x) => x.scope === this.params.scope) || {}
        return name || '商场'
      } else {
        return ''
      }
    }
  },
  methods: {
    ...mapActions(['initLocation']),
    handleCount,
    handlePath(src) {
      return handlePath(src, 720, true)
    },
    orderByClick(e) {
      this.params.orderBy = e.type
      this.getDataList()
    },
    // 初始化tab
    async caseTabClick(e) {
      this.params.caseType = e.caseType
      this.params.scope = e.scope || ''
      this.params.tags = []
      this.params.regionId = ''
      this.getTagList(e.caseType)
      this.getDataList()
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 加载标签、不会自动加载列表
    async getTagList(businessType) {
      this.$refs.tagScreenRef && this.$refs.tagScreenRef.handleComposeDelete()
      const params = {
        userType: 'B',
        businessType
      }
      const { status, data, message } = await this.$http('case/overallTagList', params)
      if (!status) {
        this.$Toast(message || '标签获取失败')
        return
      }
      await this.$refs.tagScreenRef.getCaseTags(data, false)
      this.$refs.tagScreenRef.setBusinessType(businessType)
    },
    // 输入框搜索 change
    handleSearch(val) {
      this.params.title = val
      this.loadStatus = 'loadmore'
      this.getDataList()
    },
    pickerConfirm({ value }) {
      this.params.scope = value && value.length && value[0]['scope']
      this.showPicker = false
      this.getDataList()
    },
    // 本地案例/晒家搜索框类别点击
    searchCategoryClick() {
      if (this.params.caseType === 'LOCAL_CASE') {
        this.showPicker = true
      }
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])

      const params = deepClone(this.params)
      if (params.caseType === 'LOCAL_CASE' && ['org', 'shop'].includes(params.scope)) {
        // 商场或门店案例列表只显示上架案例
        params.upShelf = 'ONLINE'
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
        const CALLING_CARD_CASEIDS = this.$storage.getItem('CALLING_CARD_CASEIDS') || []
        const checked = CALLING_CARD_CASEIDS.includes(next.id)
        prev.push({
          ...next,
          image: next.coverImg,
          checked
        })

        return prev
      }, [])
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
    },
    onConfirm({ caseTags, marketCode }) {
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
      this.params.marketCode = marketCode || ''
      this.getDataList()
    },
    // 选择案例
    async onCheckedChange(item) {
      const api = 'callingCard/' + (item.checked ? 'removeBizcardRelation' : 'addBizcardRelation')
      const { status, message } = await this.$http(api, { bizIds: [item.id], bizType: 'CASE' })
      if (status) {
        Toast(message || '操作成功')
        if (!item.checked) {
          this.$http('callingCard/sortBizcardRelation', {
            bizId: item.id,
            sort: 1
          }).then((res) => {
            item.checked = !item.checked
            uni.$emit(this.callback)
          })
        } else {
          item.checked = !item.checked
          uni.$emit(this.callback)
        }
      } else {
        Toast(message || '操作失败')
      }
    }
  },
  onLoad(options) {
    this.callback = options.callback || 'chooseCaseCallback'
    this.loading = ''
    this.initLocation()
    this.caseTabClick(this.tabs[0])
    uni.$on('choose-city', (data) => {
      // console.log(data)
      this.params.regionId = data.adcode
      this.getDataList(1)
    })
  },
  onUnload() {
    uni.$off('choose-city')
  },
  // 下拉刷新
  onPullDownRefresh() {
    this.loadStatus = 'loadmore'
    this.dataList = []
    this.getDataList().finally(() => {
      uni.stopPullDownRefresh()
    })
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
</style>
<style lang="scss" scoped>
.op-case-item {
  padding: 24rpx;
  background-color: #fff;
  position: relative;
  + .op-case-item::before {
    content: '';
    display: block;
    position: absolute;
    top: 0;
    left: 24rpx;
    right: 0;
    height: 1rpx;
    background-color: #dfdfdf;
  }
  &-info {
    padding-left: 24rpx;
    font-size: 30rpx;
    font-weight: 400;
    line-height: 42rpx;
    color: #333333;
    flex: 1;
  }
}
</style>
