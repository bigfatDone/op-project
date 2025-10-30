<template>
  <div>
    <div v-if="!isGroup" class="tab-class">
      <sl-u-tabs :list="tabList" :current="tabsIndex" @change="change" style="width: 100%"></sl-u-tabs>
    </div>
    <div class="search-class op-p-lg">
      <view>
        <sl-search
          class="op-flex-1"
          placeholder="请输入搜索关键字"
          padding="0"
          bgColor="#f1f3f8"
          v-model="queryForm.searchKeyword"
          @onSearch="onSearch"
          @onClear="onSearch"
          :clearabled="true"
          :showAction="false"
          ref="opSearchRef"
        >
          <template #right>
            <view class="search-btn op-m-l-10" @click="onSearch">搜索</view>
          </template>
        </sl-search>
      </view>
      <div class="filter-class op-flex op-flex-y-center op-m-t-30">
        <view class="label op-m-r-lg">类型</view>
        <view class="options op-flex">
          <view
            class="options-item"
            v-for="(item, index) in typeList"
            :key="index"
            @click="changeType(item, index)"
            :class="{ active: typeCurrent === index }"
          >
            {{ item.label }}
          </view>
        </view>
      </div>
      <div class="filter-class op-flex op-flex-y-center op-m-t-lg" v-if="tabList[tabsIndex].value === 'classify'">
        <view class="label op-m-r-lg">商场</view>
        <view class="options-shop op-flex">
          <view v-if="queryForm.orgName" class="options-orgName">
            {{ queryForm.orgName }}
            <view class="org-clear-icon">
              <u-icon name="close" size="12" color="#3278fe" @click.stop="clearOrgSelection"></u-icon>
            </view>
          </view>
          <view
            class="options-item"
            v-for="(item, index) in filtrationList"
            :key="index"
            @click="ChangeShop(item, index)"
            :class="{ active: fifCurrent === index }"
          >
            {{ item.label }}
          </view>
        </view>
      </div>
    </div>

    <scroll-view id="scrollContent" class="scroll-content" :style="{ height: scrollHeight }" :scroll-y="true" @scrolltolower="reachBottom">
      <div class="content-class">
        <view v-if="!dataList.length && !loading" class="empty op-flex op-flex-xy-center">
          <u-empty
            width="340rpx"
            mode="list"
            text="暂无数据"
            icon="https://mtdsosscdn.oppein.com/empty/list.png"
            iconColor="#D8D8D8"
            textColor="#D8D8D8"
            :textSize="16"
          ></u-empty>
        </view>
        <div class="card-class" v-for="(item, index) in dataList" :key="index" @click="jumpToDetail(item)">
          <sl-image height="260rpx" width="100%" radius="8rpx 8rpx 0 0" :src="item.coverImage"></sl-image>
          <div class="eye-class op-p-x-lg op-p-y-sm">
            <sl-icon
              :label="handleCount(item.viewCount)"
              labelPos="right"
              labelSize="24rpx"
              labelColor="#fff"
              name="liulan1"
              color="#fff"
              size="12"
            ></sl-icon>
          </div>
          <view class="title op-p-x-lg op-m-t-lg">{{ item.title }}</view>
          <view class="op-p-x-lg op-m-y-lg op-p-b-base">
            <scroll-view :scroll-x="true" style="width: 100%; white-space: nowrap; overflow-x: scroll">
              <view class="op-flex">
                <view :class="auth.belongType" class="op-m-r-base" v-for="(auth, authIndex) in item.authList" :key="authIndex">
                  {{ auth.dataDesc }}
                </view>
              </view>
            </scroll-view>
          </view>
          <div class="pendant-class">{{ item.labelList[0].labelName }}</div>
        </div>
      </div>
    </scroll-view>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import { handleCount } from '@/utils/tools'

export default {
  data() {
    return {
      scrollHeight: '72vh',
      tabsIndex: 0,
      tabList: [
        {
          name: '本商场',
          value: 'market'
        },
        {
          name: '事业线',
          value: 'classify'
        },
        {
          name: '集团',
          value: 'group'
        }
      ],
      loading: false,
      value: '',
      typeList: [
        { id: '', label: '全部' },
        { id: 'jiti', label: '集体' },
        { id: 'geren', label: '个人' }
      ],
      filtrationList: [
        // { id: 'all', label: '全部' },
        { id: 'filter', label: '选择' }
      ],
      dataList: [],
      typeCurrent: 0,
      fifCurrent: 0,
      queryForm: {
        pageNo: 1,
        pageSize: 10,
        labelList: [],
        marketClassifyList: [],
        orgId: '',
        orgName: '',
        searchKeyword: '',
        articleStatus: 'published'
      },
      total: 0
    }
  },
  computed: {
    ...mapGetters(['systemInfo', 'userInfo']),
    isGroup() {
      return this.userInfo?.orgId === '1'
    }
  },
  mounted() {
    this.queryForm.orgId = this.isGroup ? '' : this.userInfo?.orgId || ''
    this.getData()
    uni.$on('update-honor-list', () => {
      this.dataList = []
      this.getData()
    })
    this.$nextTick(() => {
      this.initScrollHeight()
    })
  },
  destroyed() {
    uni.$off('choose-market')
    uni.$off('update-honor-list')
  },
  methods: {
    handleCount,
    async initScrollHeight() {
      const searchEle = await this.$u.getRect('.search-class')
      this.scrollHeight = `calc(100vh - ${searchEle.top + searchEle.height + 10}px)`
    },
    onSearch() {
      this.dataList = []
      this.getData()
    },
    reachBottom() {
      if (this.dataList.length < this.total) {
        this.queryForm.pageNo += 1
        this.getData()
      }
    },
    async getData() {
      if (this.queryForm.pageNo === 1) {
        this.total = 0
        this.dataList = []
      }
      this.loading = true
      uni.showLoading()
      const { status, data } = await this.$http('HonorWall/honorWallPage', this.queryForm)
      if (!status) {
        this.loading = false
        uni.hideLoading()
        return
      }
      const list = data.records || []
      this.dataList = this.queryForm.pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.loading = false
      uni.hideLoading()
    },
    change(item) {
      this.typeCurrent = 0
      this.fifCurrent = 0
      this.tabsIndex = item.index
      this.queryForm.pageNo = 1
      this.queryForm.labelList = []
      this.queryForm.searchKeyword = ''
      this.queryForm.marketClassifyList = []
      this.queryForm.orgId = ''
      this.queryForm.orgName = ''
      if (item.value === 'classify') {
        this.queryForm.marketClassifyList = (this.userInfo?.belongMarketClassifyList || []).map((item) => item.belongMarketClassify)
      } else if (item.value === 'group') {
        this.queryForm.orgId = ''
      } else {
        this.queryForm.orgId = this.userInfo?.orgId || ''
      }
      this.dataList = []
      this.getData()
      this.$nextTick(() => {
        this.initScrollHeight()
      })
    },
    changeType(item, index) {
      this.typeCurrent = index
      this.queryForm.pageNo = 1
      this.queryForm.labelList = [item.id]
      if (item.id === '') {
        this.queryForm.labelList = []
      }
      this.dataList = []
      this.getData()
    },
    ChangeShop(item, index) {
      this.fifCurrent = index
      this.queryForm.pageNo = 1
      this.dataList = []
      if (item.id === 'filter') {
        uni.$on('choose-market', (list) => {
          if (!list.length) {
            return
          }
          this.queryForm.marketClassifyList = []
          this.queryForm.orgId = list[0].orgId
          this.queryForm.orgName = list[0].orgName
          this.getData()
          uni.$off('choose-market')
        })
        this.$jumpTo({
          name: 'wall-fame-marketFilter',
          params: {
            isMultiple: 'no'
          }
        })
      } else {
        this.queryForm.marketClassifyList = (this.userInfo?.belongMarketClassifyList || []).map((item) => item.belongMarketClassify)
        this.queryForm.orgId = ''
        this.getData()
      }
    },
    clearOrgSelection() {
      this.queryForm.pageNo = 1
      this.queryForm.orgId = ''
      this.queryForm.orgName = ''
      // 恢复分类过滤（清空商场选择时回到事业线筛选）
      this.queryForm.marketClassifyList = (this.userInfo?.belongMarketClassifyList || []).map((item) => item.belongMarketClassify)
      this.dataList = []
      this.getData()
    },
    jumpToDetail(item) {
      this.$jumpTo({
        name: 'wall-fame-detail',
        params: {
          id: item.id
        }
      })
    }
  },
  onReachBottom() {
    if (this.total < 10) {
      return false
    } else {
      this.queryForm.pageNo += 1
      this.getData()
    }
  }
}
</script>
<style lang="scss" scoped>
.tab-class {
  width: 750rpx;
  background-color: white;
  /deep/ .u-tabs__wrapper__nav {
    display: flex;
  }
  /deep/ .u-tabs__wrapper__nav__item {
    width: 30%;
  }
}
.search-class {
  background-color: white;
  .search-btn {
    padding: 12rpx 30rpx;
    background: linear-gradient(90deg, #6c95ff 0%, #4378ff 100%);
    border-radius: 999rpx;
    border: 2rpx solid #c4d5ff;
    font-size: 22rpx;
    font-weight: 400;
    color: #ffffff;
    text-align: center;
  }
  .filter-class {
    .label {
      max-width: 80rpx;
      font-family: PingFangSC-Regular;
      font-weight: 400;
      font-size: 24rpx;
      color: #333333;
    }

    .options {
      .options-item {
        margin-right: 20rpx;
        height: 64rpx;
        line-height: 64rpx;
        border-radius: 32rpx;
        padding: 0 30rpx;
        color: #666;
        background-color: #f2f2f2;
        border-radius: 50rpx;
        font-family: PingFangSC-Regular;
        font-weight: 400;
        font-size: 28rpx;
        text-align: center;
      }
      .active {
        background-color: #3278fe;
        color: white;
        border-radius: 50rpx;
      }
    }
    .options-shop {
      .options-orgName {
        margin-right: 20rpx;
        height: 48rpx;
        line-height: 48rpx;
        border-radius: 32rpx;
        padding: 0 30rpx;
        padding-right: 56rpx;
        color: #3278fe;
        border: 1rpx solid #3278fe;
        border-radius: 50rpx;
        font-family: PingFangSC-Regular;
        font-weight: 400;
        font-size: 28rpx;
        text-align: center;
        position: relative;
      }
      .org-clear-icon {
        position: absolute;
        top: -8rpx;
        right: -8rpx;
        width: 36rpx;
        height: 36rpx;
        border-radius: 50rpx;
        border: 1rpx solid #3278fe;
        background: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .options-item {
        margin-right: 20rpx;
        height: 48rpx;
        line-height: 48rpx;
        border-radius: 32rpx;
        padding: 0 30rpx;
        color: #3278fe;
        font-family: PingFangSC-Regular;
        font-weight: 400;
        font-size: 28rpx;
        text-align: center;
      }
    }
  }
}
.scroll-content {
  overflow-y: scroll;
  scrollbar-width: none;
  padding-bottom: 30rpx;
}
.content-class {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  width: 750rpx;
  height: auto;
  box-sizing: border-box;
  background-color: #f1f3f5;
  padding: 0 20rpx;
  .empty {
    width: 100%;
    height: 480rpx;
  }
  .card-class {
    margin: 20rpx 0;
    width: 48%;
    height: auto;
    background-color: white;
    border-radius: 8rpx;
    box-sizing: border-box;
    position: relative;
    .title {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-family: PingFangSC-Medium;
      font-weight: 500;
      font-size: 28rpx;
      color: #333333;
    }
    .eye-class {
      border-radius: 20rpx;
      position: absolute;
      top: 210rpx;
      right: 10rpx;
      background-color: rgba($color: #000000, $alpha: 0.5);
    }
    .pendant-class {
      position: absolute;
      left: 30rpx;
      top: -1rpx;
      width: 39rpx;
      height: 100rpx;
      padding: 5rpx 10rpx;
      color: white;
      background-image: url('https://mtdsosscdn.oppein.com/MTDS/sale-tool-frontend/images/common/bookmark.png');
      background-size: 49rpx 116rpx;
      background-repeat: no-repeat;
      font-size: 26rpx;
      padding-top: 10rpx;
    }

    .market,
    .marketClassify {
      height: 36rpx;
      line-height: 36rpx;
      border-radius: 6rpx;
      font-family: PingFangSC-Regular;
      font-weight: 400;
      font-size: 20rpx;
      text-align: center;
      padding: 0 10rpx;
    }
    .marketClassify {
      color: #b76c6d;
      background: #f8f0f4;
    }
    .market {
      color: #5375cd;
      background: #eaeffb;
    }
  }
}
</style>
