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
      <view id="screenBox" style="background-color: #fff" slot="head">
        <sl-search
          placeholder="搜索素材名称"
          @onSearch="onSearch"
          :showAction="true"
          backgroundColor="#f5f5f5"
          bgColor="#fff"
          ref="opSearchRef"
        ></sl-search>
        <CaseOrderbyScreen :orderBy="params.orderBy" :total="total" @orderByClick="orderByClick"></CaseOrderbyScreen>
        <CaseMaterialScreen ref="MeterialScreenRef" @loadData="loadData"></CaseMaterialScreen>
      </view>
      <view class="op-case-content" slot="content" v-if="dataList.length">
        <view class="op-case-content-box">
          <view v-for="(item, index) in dataList" :key="index" class="op-case-item op-flex">
            <view class="op-case-item-image">
              <sl-image width="240rpx" height="180rpx" mode="widthFix" radius="8rpx" bg-color="d8d8d8" :src="handlePath(item)"></sl-image>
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
import { mapGetters } from 'vuex'
import { Toast } from '@/utils/dialog'
import { handlePath, handleCount } from '@/utils/tools'
import CaseOrderbyScreen from '@/pages-material/components/case-orderby-screen'
import CaseMaterialScreen from './components/case-material-screen'
// ps: 选择名片关联的素材专用页面
export default {
  components: { CaseOrderbyScreen, CaseMaterialScreen },
  data() {
    return {
      isBack: 'yes', // 是否显示返回按钮 默认显示
      hideHead: null, // 是否隐藏导航栏 默认显示 yes
      autoBack: null, // 是否自动返回
      isMiniprogram: null, // 是否小程序中引入
      operationType: null, // 操作类型
      isMultiple: 'yes', // 是否多选
      fromApplication: '', // 引入场景。
      callback: 'chooseCaseCallback',
      loading: '',
      scrollStyle: {
        margin: '24rpx 24rpx 0',
        backgroundColor: '#fff',
        borderRadius: '12rpx'
      },
      total: 0,
      dataList: [],
      params: {
        keyWord: '',
        orderBy: '',
        categoryIds: [1, 8, 9, 10],
        tags: [],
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
    ...mapGetters(['userInfo', 'systemInfo']),
    // 是否选择案例模式
    isChoose() {
      return !!(this.operationType === 'choose')
    }
  },
  methods: {
    handleCount,
    handlePath(item) {
      return handlePath(item.url, 720, true)
    },
    orderByClick(e) {
      this.params.orderBy = e.type
      this.getDataList()
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    loadData(params) {
      Object.keys(params).forEach((key) => {
        this.params[key] = params[key]
      })
      this.getDataList()
    },
    // 输入框搜索 change
    onSearch(val) {
      this.params.keyWord = val
      this.loadStatus = 'loadmore'
      this.getDataList()
    },
    // 初始化加载
    async initStart() {
      this.dataList = []
      await this.$refs.MeterialScreenRef.initData()
      await this.getDataList()
      this.$refs.opScrollList.initScroll()
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      if (params.categoryId) {
        delete params.categoryIds
      }
      if (pageNo === 1) {
        this.dataList = []
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http('material/materialArticlePage', params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      const list = (data.records || []).reduce((prev, next) => {
        const CALLING_CARD_MATERIALIDS = this.$storage.getItem('CALLING_CARD_MATERIALIDS') || []
        const checked = CALLING_CARD_MATERIALIDS.includes(next.id)
        prev.push({
          ...next,
          image: next.url,
          title: next.name,
          checked,
          businessType: 'MATERIAL'
        })
        return prev
      }, [])
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },

    // 下拉刷新触发对应组件的刷新事件
    pullDownRefresh() {
      this.dataList = []
      this.getDataList().finally(() => {
        uni.stopPullDownRefresh()
      })
    },
    // 选择案例
    async onCheckedChange(item) {
      const api = 'callingCard/' + (item.checked ? 'removeBizcardRelation' : 'addBizcardRelation')
      const { status, message } = await this.$http(api, { bizIds: [item.id], bizType: 'MATERIAL' })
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
        // item.checked = !item.checked
        // uni.$emit(this.callback)
      } else {
        Toast(message || '操作失败')
      }
    }
  },
  async onLoad(options) {
    this.callback = options.callback || 'chooseMaterialCallback'
    this.loading = ''
    this.initStart()
  },
  // 下拉刷新
  onPullDownRefresh() {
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
