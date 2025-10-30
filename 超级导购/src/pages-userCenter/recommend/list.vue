<template>
  <view class="op_main op_flex op-flex-column op_height100 op-bg-color">
    <template v-if="isLoadEnd">
      <view class="op_flex top_box op-bg-fff op_border_bottom1_eee">
        <view class="op_col_12">
          <!-- 搜索框 -->
          <view class="op_col_12 op_flex search_box">
            <view class="op_flex">
              <i class="iconfont icon-sousuo"></i>
            </view>
            <input
              class="op_flex1 op-color-999"
              placeholder-class="op-color-999"
              type="text"
              :value="params.keyword"
              data-name="keyword"
              placeholder="搜索客户姓名/电话/地址等"
              :maxlength="100"
              @input="inputEdit"
              @blur="inputEdit"
              @confirm="inputEdit"
            />
            <view class="op_flex op_flex_center op_margin_left05 op-color-fff search_button" @tap="toSearch()">
              <text>搜索</text>
            </view>
          </view>
          <!-- 筛选框 -->
          <ul class="op_col_12 op_flex tab_box">
            <li class="op_flex op_flex1 op_flex_center" v-for="(item, index) in topMenuList" :key="index" @tap="selectTopMenu(item)">
              <view class="op_inline_block op_margin_right05 title">{{ item.key === 0 ? item.title : item.list[item.key].label }}</view>
              <i class="op_inline_block op_flex_center iconfont icon-xiangxiajiantou"></i>
            </li>
          </ul>
        </view>
      </view>
      <scroll-view class="op_flex1" :style="scrollHeight" scroll-y @scrolltolower="scrolltolower">
        <ul class="op_col_12 op_padding_bottom4" v-if="!isLoading && recommendList.length">
          <li class="op_col_12"><RecommendList :recommendList="recommendList" /></li>
          <li class="op_col_12 op_margin_bottom1" v-if="pageNo >= allNo">
            <NoData class="op_col_12" :hasImg="false" residueHeight="100" desc="没有更多数据了" :isLoading="false" />
          </li>
        </ul>
        <NoData :desc="isLoading ? '数据加载中..' : '暂无数据'" :isLoading="isLoading" v-else />
      </scroll-view>
    </template>
    <NoData :desc="!isLoadEnd ? '数据加载中..' : '暂无数据'" :isLoading="!isLoadEnd" v-else />
  </view>
</template>

<script>
import CommonMixin from '../static/mixins/CommonMixin'
import NoData from '../components/NoData'
import RecommendList from './components/RecommendList'

export default {
  components: {
    NoData,
    RecommendList
  },
  mixins: [CommonMixin],
  data() {
    return {
      isLoadEnd: false,
      isLoading: true,
      query: null,
      scrollHeight: '',
      allNo: 1,
      pageNo: 0,
      pageSize: 10,
      params: {
        keyword: '',
        status: '',
        createDtStart: '',
        createDtEnd: '',
        sharer: '',
        referrer: '',
        salesmanId: '',
        result: 1
      },
      topMenuList: [
        {
          title: '分配状态',
          type: 'status',
          key: 0,
          list: [
            {
              label: '全部',
              value: ''
            },
            {
              label: '待分配',
              value: '1'
            },
            {
              label: '已分配',
              value: '2'
            },
            {
              label: '已建档',
              value: '3'
            }
          ]
        },
        {
          title: '报备结果',
          type: 'result',
          key: 1,
          list: [
            {
              label: '全部',
              value: ''
            },
            {
              label: '有效单',
              value: '1'
            },
            {
              label: '无效单',
              value: '0'
            }
          ]
        }
      ],
      recommendList: [
        // {
        //   name: '11',
        //   tel: '18812881688',
        //   status: 1,
        //   sourceChannelName: '欧派家居集团小程序'
        // }
      ]
    }
  },
  methods: {
    inputEdit(e) {
      const name = e.currentTarget.dataset.name
      this.params[name] = e.detail.value
      this.$forceUpdate()
    },
    toSearch(isCheck = true) {
      if (isCheck && !this.params.keyword) {
        return
      }
      this.pageNo = 0
      this.allNo = 1
      this.getList()
    },
    selectTopMenu(item) {
      uni.showActionSheet({
        itemList: item.list.map((x) => x.label),
        success: (res) => {
          this.$set(item, 'key', res.tapIndex)
          this.$nextTick(() => {
            this.params[item.type] = item.list[res.tapIndex].value
            this.$forceUpdate()
            this.toSearch(false)
          })
        },
        fail: function (res) {
          console.log(res.errMsg)
        }
      })
    },
    scrolltolower() {
      this.getList()
    },
    async getList() {
      if (this.pageNo >= this.allNo) {
        return
      }
      this.isLoading = true
      if (this.pageNo === 0) {
        this.recommendList = []
      }
      this.pageNo += 1
      const responseData = await this.$uniAjax('userCenter/reportPage', {
        pageNo: this.pageNo,
        pageSize: this.pageSize,
        ...this.params
      })
      const list = responseData?.data?.records?.length ? responseData.data.records : []
      list.forEach((item) => {
        item.checked = false
        item.locationName = item.communityName
        item.createDtShow = this.nowTime(1, item.createDt, 0)
      })
      this.allNo = responseData?.data?.pages ? parseInt(responseData?.data?.pages) : 1
      this.recommendList = this.recommendList.concat(list)
      this.isLoading = false
      this.$forceUpdate()
    },
    async getTopHeight() {
      const topBox = await this.getSelectorInfo('.top_box')
      this.scrollHeight = `height:${this.systemInfo.windowHeight - topBox[0].height}px;`
    },
    async initStart() {
      const recommendListIsUpdate = uni.getStorageSync('recommendListIsUpdate')
      if (recommendListIsUpdate) {
        uni.removeStorageSync('recommendListIsUpdate')
        this.isLoadEnd = false
      }
      if (this.isLoadEnd) {
        return
      }
      this.isLoadEnd = true
      this.$nextTick(async () => {
        await this.getTopHeight()
        this.toSearch(false)
      })
    }
  },
  onShareAppMessage() {
    return {
      title: '客户推荐',
      path: `pages-userCenter/recommend/list`
    }
  },
  onLoad(query) {
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.query = query || null
  },
  async onShow() {
    this.initStart()
  },
  async onPullDownRefresh() {
    setTimeout(() => {
      uni.stopPullDownRefresh()
    }, 300)
    this.isLoadEnd = false
    this.initStart()
  }
}
</script>
<style lang="scss">
@import '../scss/iconfont.css';
@import '../scss/base_reset.css';
@import '../scss/op_flex.scss';
@import '../scss/op_base.scss';

.top_box {
  padding: 0 24rpx;
}

.search_box {
  height: 74rpx;
  border-radius: 37rpx;
  border: 2rpx solid #c4d5ff;
  margin: 24rpx 0;
  .icon-sousuo {
    width: 31rpx;
    height: 31rpx;
    margin: 20rpx;
    color: #999999;
  }
  input {
    height: 70rpx;
    line-height: 70rpx;
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #191919;
    line-height: 33rpx;
  }
  .search_button {
    width: 120rpx;
    height: 70rpx;
    background: linear-gradient(90deg, #6c95ff 0%, #4378ff 100%);
    border-radius: 35rpx;
    border: 4rpx solid #c4d5ff;
    text {
      font-size: 28rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      line-height: 40rpx;
    }
  }
}

.tab_box {
  padding-bottom: 24rpx;
  .title {
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 33rpx;
  }
  i {
    color: #4367ff;
    font-size: 22rpx;
  }
}
</style>
