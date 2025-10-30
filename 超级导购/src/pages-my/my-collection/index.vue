<template>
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
      <sl-search
        placeholder="输入关键字搜索"
        v-model="keyword"
        @onSearch="onSearch"
        :showAction="true"
        backgroundColor="#f5f5f5"
        bgColor="#fff"
        class="op-case-search"
        ref="opSearchRef"
      ></sl-search>
      <!-- <u-tabs class="op-p-l-20" lineColor="#4367FF"
      :activeStyle="{ color: '#4367FF' }" :list="moduleList" @change="tabChange"></u-tabs> -->
      <view class="grid-box">
        <u-grid :border="false" col="4">
          <u-grid-item v-for="(item, idx) in moduleList" :key="item.type">
            <view class="grid-item" :class="{ 'grid-active': listTypeList.includes(item.type) }">
              <span @click="gridClick(idx)">{{ item.name }}</span>
            </view>
          </u-grid-item>
        </u-grid>
      </view>
    </view>
    <view class="op-case-content" slot="content">
      <view class="op-case-content-box">
        <view v-for="(item, index) in dataList" :key="index">
          <CollectionItem
            :item="item"
            v-if="item.deleted != 1"
            :index="index"
            @cancel="cancelCollect"
            @confirm="getDataList(1)"
          ></CollectionItem>
        </view>
      </view>
    </view>
  </sl-scroll-page>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
// import businessTypeList from './businessTypeList'

import CollectionItem from './components/collection-item/index.vue'

export default {
  components: { CollectionItem },
  props: {
    // 是否为组件引入
    isComponent: { type: Boolean, default: false },
    swiperHeight: {
      type: [Number, String],
      default: 0
    }
  },
  data() {
    return {
      isBack: '',
      pageInfo: { title: '' },
      loading: '',
      scrollStyle: {
        margin: '24rpx 24rpx 0',
        backgroundColor: '#f1f3f5',
        borderRadius: '12rpx'
      },
      total: 0,
      dataList: [],
      current: 'null',
      tabList: [],
      // 业务类型
      businessType: null,
      listType: '', // 点击的标签
      listTypeList: [], // 已选标签
      // api文档 http://10.10.6.163:8112/app/mtds-super-guide?apiId=FD86DA72F89457854A1120D30E9945AC
      keyword: '',
      params: {
        keyword: '',
        actionType: 'COLLECT',
        businessTypeList: [],
        categoryId: '',
        pageSize: 50,
        pageNo: 1
      },
      languageParams: {
        content: '',
        searchType: 'sales',
        isCollection: 1,
        pageSize: 20,
        pageNo: 1
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo']),
    moduleList() {
      // 判断是否从案例列表跳转过来
      let tabList = this.$deepClone(this.tabList)
      if (this?.businessType === 'case') {
        tabList = this.tabList.filter((i) => i.type === 'case')
      }
      return tabList
    }
  },
  methods: {
    // 重置搜索参数
    resetParams() {
      if (this.listType) {
        // 单选 start
        if (this.listTypeList.includes(this.listType)) {
          this.listTypeList = []
        } else {
          this.listTypeList = [this.listType]
        }
        // 单选 end

        // 多选 start
        // if (this.listTypeList.includes(this.listType)) {
        //   if (this.listType === 'language') {
        //     this.listTypeList = []
        //   } else {
        //     this.listTypeList.splice(this.listTypeList.indexOf(this.listType), 1)
        //   }
        // } else {
        //   this.listTypeList.push(this.listType)
        // }
        // 多选 end
      }
      let businessTypeList = []
      if (!this.listTypeList.length) {
        businessTypeList = this.moduleList.reduce((total, current) => {
          return total.concat(current.businessTypeList)
        }, [])
      } else {
        const selectModuleList = this.moduleList.filter((i) => this.listTypeList.includes(i.type))
        businessTypeList = selectModuleList.reduce((total, current) => {
          return total.concat(current.businessTypeList)
        }, [])
      }
      this.params = {
        keyword: this.keyword,
        actionType: 'COLLECT',
        businessTypeList: businessTypeList,
        pageSize: 50,
        pageNo: 1
      }
      this.languageParams = {
        content: this.keyword,
        searchType: 'sales',
        isCollection: 1,
        pageSize: 20,
        pageNo: 1
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 输入框搜索 change
    onSearch(value) {
      this.keyword = value
      this.loadStatus = 'loadmore'
      this.params.keyword = this.keyword
      // if (this.listType === 'language') {
      //   this.languageParams.content = this.keyword
      // } else {
      //   this.params.keyword = this.keyword
      // }
      this.getDataList()
    },
    // 初始化加载
    async initStart() {
      this.dataList = []
      await this.getCollectCategory()
      await this.resetParams()
      await this.getBehaviorPage()
      this.$refs.opScrollList.initScroll()
    },
    getDataList(pageNo = 1) {
      this.getBehaviorPage(pageNo)
      // 接口已整合
      // if (this.listType === 'language' && this.listTypeList.includes(this.listType)) {
      //   this.getLanguageDataList(pageNo)
      // } else {
      //   this.getBehaviorPage(pageNo)
      // }
    },
    // 获取收藏分类标签
    async getCollectCategory() {
      const { status, data, message } = await this.$http(
        'collection/getCollectCategory',
        {},
        {
          loading: false
        }
      )
      if (!status) {
        this.loading = 'error'
        uni.showToast({ title: message || '数据获取失败', icon: 'none' })
        return
      }
      this.tabList = data
    },
    // 获取列表数据
    async getBehaviorPage(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      console.log('getBehaviorPage========changeFootrt')
      const { status, data, message } = await this.$http('collection/getBehaviorPage', this.params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loading = 'error'
        uni.showToast({ title: message || '数据获取失败', icon: 'none' })
        return
      }

      this.loading = 'success'
      const list = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          title: next.businessName || '',
          info: next.introduce || '',
          imageUrl:
            next.imgUrl &&
            handlePath(
              next.imgUrl,
              512,
              ['material', 'product', 'brandCulture', 'certificate', 'video', 'activity'].includes(next.collectType) ||
                ['DESIGN_CASE', 'TEMPLATE_CASE', 'CMS_59800', 'CMS_OPPEIN_HM_PRODUCT', 'service_main_promotion_taocan'].includes(
                  next.businessType
                )
            )
        })
        return prev
      }, [])
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
    },
    // 获取话术库列表数据
    async getLanguageDataList(pageNo = 1) {
      this.languageParams.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http('material/selectSalesLanguagePage', this.languageParams, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loading = 'error'
        uni.showToast({ title: message || '数据获取失败', icon: 'none' })
        return
      }

      this.loading = 'success'
      const list = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          title: next.businessName || '',
          info: next.content || '',
          imageUrl: null
        })
        return prev
      }, [])
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
    },
    tabChange({ index }) {
      this.listType = this.tabList[index]['type']
      this.resetParams()
      if (this.tabList[index]['type'] === 'language') {
      } else {
        this.params.businessTypeList = this.tabList[index]['businessTypeList']
      }
      this.getDataList()
      // this.$refs.opSearchRef.handlerClear()
    },
    gridClick(index) {
      console.log("this.tabList[index]['type']===", index, this.tabList[index]['type'])
      this.listType = this.tabList[index]['type']
      this.resetParams()
      // if (this.tabList[index]['type'] === 'language') {
      // } else {
      //   this.params.businessTypeList = this.tabList[index]['businessTypeList']
      // }
      this.getDataList()
    },
    cancelCollect(i) {
      this.dataList.splice(i, 1)
      uni.showToast({ title: '取消收藏成功', icon: 'none' })
      uni.$emit('CollectDataChange')
    },
    // 下拉刷新触发对应组件的刷新事件
    pullDownRefresh() {
      this.dataList = []
      this.getBehaviorPage().finally(() => {
        uni.stopPullDownRefresh()
      })
    }
  },
  onLoad(query) {
    this.businessType = query?.businessType
    if (this.businessType === 'case') {
      this.listTypeList = ['case']
    }
    this.isBack = query?.isBack || 'yes'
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
.op-case-search {
  &-icon {
    font-size: 50rpx;
    font-weight: bold;
    color: #4367ff;
  }
}
.grid-box {
  background: #ffffff;
  border-radius: 16rpx;
  margin: 0 24rpx;
  padding: 32rpx 0 16rpx;
  position: relative;
  .grid-item {
    font-size: 26rpx;
    margin-bottom: 16rpx;
    span {
      vertical-align: top;
      display: inline-block;
      padding: 8rpx 20rpx;
      color: #666666;
    }
  }
  .grid-active {
    span {
      color: #ffffff;
      background: #4367ff;
      border-radius: 27rpx;
    }
  }
}
.op-case-content-box {
  overflow: hidden;
}
.op-choose-footer {
  padding: 25rpx;
  text-align: center;
  &-btn {
    color: #ffffff;
    border-color: #4367ff;
    background-color: #4367ff;
    height: 70rpx;
    line-height: 70rpx;
    font-size: 25rpx;
    font-weight: 400;
    border-radius: 5rpx;
  }
}
</style>
<style lang="css">
.u-grid .u-grid-item:not(:nth-child(4n)) :after {
  content: '';
  position: absolute;
  right: 0;
  top: 0;
  margin-top: 16rpx;
  width: 1px;
  height: 24rpx;
  background: #d8d8d8;
}
.u-grid .u-grid-item:last-child :after {
  display: none;
}
</style>
