<template>
  <view>
    <sl-menu-button-left-area :showBack="true" id="searchBox">
      <view style="z-index: -1">
        <SearchSingleTag
          :value="params.keyWord"
          ref="searchSingleTagRef"
          :placeholder="placeholder || '案例/素材/产品/楼盘/小区'"
          padding="0 0 0rpx"
          bgColor="#f5f5f5"
          backgroundColor="#f5f5f5"
          suggestionBg="#fff"
          :focus="true"
          :offsetTop="offsetTopHeight"
          @onSearch="onSearch"
          @onSelect="onSelect"
        ></SearchSingleTag>
      </view>
    </sl-menu-button-left-area>
    <view :style="{ marginTop: offsetTopHeight + 'px' }">
      <SearchStorageList
        ref="searchStorageList"
        :list="storageList"
        :storageKey="storageKey"
        @select="selectStorage"
        @clear="clearStorage"
      ></SearchStorageList>
    </view>
    <view class="search-find">
      <view class="search-find-head">
        <view class="search-find-head-title">搜索发现</view>
        <view class="search-find-head-refresh" @click="updateSerachFind()">
          <sl-icon name="shuaxin" color="#6b6b6b" label-color="#6b6b6b" label-size="24rpx" size="15" label="换一换"></sl-icon>
        </view>
      </view>
      <view class="search-find-content">
        <view class="search-find-content-li" v-for="(item, index) in findList" :key="index">
          <text class="op-m-r-20 op-nowrap" @click="jumpToList({ keyWord: item.keyword })">{{ item.keyword }}</text>
          <view class="icon-box" v-if="item.hot || item.explosion || item.newed">
            <sl-icon
              name="biaoshi"
              size="15"
              :color="item.hot ? '#f85a5a' : item.explosion ? '#FF7F26' : item.newed ? '#4378FF' : ''"
            ></sl-icon>
            <view class="icon-text">{{ item.hot ? '热' : item.explosion ? '爆' : item.newed ? '新' : '' }}</view>
          </view>
        </view>
      </view>
      <view v-if="bannerURL" class="search-find-banner">
        <view class="banner" @click="onBannerClick">
          <image :src="bannerURL" mode="scaleToFill" />
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import SwiperHandleMixin from '@/pages/static/SwiperHandleMixin'
import { handlePath } from '@/utils/tools'
import SearchSingleTag from './components/SearchSingleTag.vue'
import SearchStorageList from '../components/search-storage-list'
// import SearchHotList from '../components/search-hot-list'

const OVERALL_CASE_SEARCH_KEYWORD = 'overall_case_search_keyword'

export default {
  components: { SearchSingleTag, SearchStorageList },
  mixins: [SwiperHandleMixin],
  data() {
    return {
      query: {},
      storageKey: OVERALL_CASE_SEARCH_KEYWORD,
      storageList: [],
      placeholder: '',
      businessType: 'DESIGN_CASE',
      offsetTopHeight: 0,
      findData: [],
      findList: []
    }
  },
  computed: {
    bannerURL() {
      const activityBanner = this.getActivityBanner()
      if (!activityBanner) {
        return
      }
      return handlePath(activityBanner, 720)
    }
  },
  methods: {
    async getOffsetTopHeight() {
      /* #ifdef MP-WEIXIN */
      const menuButtonObject = wx.getMenuButtonBoundingClientRect()
      const offsetTop = menuButtonObject.top + menuButtonObject.height + 10
      this.offsetTopHeight = offsetTop
      /* #endif */
      // h5
      /* #ifdef H5 */
      const searchBox = await this.$u.getRect('#searchBox')
      this.offsetTopHeight = searchBox.height + searchBox.top
      /* #endif */
    },
    onSearch() {
      const searchText = this.$refs.searchSingleTagRef.searchText || this.placeholder || ''
      searchText && this.setSearchStorage('keywords', searchText)
      this.jumpToList({ keyWord: searchText })
    },
    onSelect(item) {
      if (item && item.code) {
        this.setSearchStorage('tag', item)
        this.jumpToList({ ...item })
      } else {
        this.setSearchStorage('keywords', item.name)
        this.jumpToList({ keyWord: item.name })
      }
    },
    // 点击搜索记录事件
    selectStorage({ searchType, value }) {
      if (searchType === 'keywords') {
        this.jumpToList({ keyWord: value })
      } else {
        this.setSearchStorage('tag', value)
        this.jumpToList({ ...value })
      }
    },
    // 设置搜索缓存
    setSearchStorage(searchType, data) {
      const storageList = this.$deepClone(this.storageList || [])

      // 当前搜索数据是否在缓存中存在
      const isExist = storageList.reduce((prev, next) => {
        if (searchType === 'keywords' && next.searchType === searchType) {
          if (next.value === data) {
            prev = true
          }
        }
        if (searchType === 'tag' && next.searchType === searchType) {
          if (next.value.code === data.code && next.value.typeCode === data.typeCode) {
            prev = true
          }
        }
        return prev
      }, false)

      if (isExist) {
        return
      }

      // 缓存处理
      const searchData = {
        searchType: searchType,
        value: data
      }
      storageList.unshift(searchData)
      // 搜索记录不能超过20条
      if (storageList.length > 10 && searchData) {
        storageList.pop()
      }

      this.storageList = storageList
      this.$storage.setItem(OVERALL_CASE_SEARCH_KEYWORD, storageList)
    },
    jumpToList(params = {}) {
      this.$jumpTo({ name: 'overall-searchResult', params: { ...params, ...this.query } })
    },
    handleHotSearch(e) {
      this.jumpToList({ keyWord: e.keyword || e.keyWord })
    },
    clearStorage(list) {
      this.storageList = list
    },
    // 获取搜索发现
    async getSearchFindList() {
      try {
        const { status, data, message } = await this.$http('case/searchDiscovers', {
          businessType: '',
          pageNo: 1,
          pageSize: 30
        })
        if (!status) {
          this.$Toast(message || '获取失败')
          return
        }
        if (data && data.length) {
          this.findData = data
          this.findList = this.getHotFindArr(data)
        }
      } catch (error) {
        console.error(error)
      }
    },
    updateSerachFind() {
      this.findList = this.getHotFindArr(this.findData)
    },
    getHotFindArr(arr) {
      const ar = JSON.parse(JSON.stringify(arr))
      const newArr = []
      const rangNum = ar.length > 6 ? 6 : ar.length
      while (newArr.length < rangNum) {
        const num = Math.floor(Math.random() * ar.length)
        newArr.push(ar.splice(num, 1)[0])
      }
      return newArr
    },
    onBannerClick() {
      this.$jumpTo({ name: 'activity-case-quanan' })
    }
  },
  onLoad(query) {
    this.businessType = query.type
    if (query.placeholder) {
      this.placeholder = decodeURIComponent(query.placeholder)
    }
    this.query = query
    this.getOffsetTopHeight()
    this.getSearchFindList()
  },
  onShow() {
    this.storageList = [...new Set(this.$storage.getItem(OVERALL_CASE_SEARCH_KEYWORD))]
    this.$refs.searchStorageList && this.$refs.searchStorageList.initData()
  }
}
</script>
<style>
page {
  background: #fff;
}
</style>
<style lang="scss" scoped>
.search-find {
  .search-find-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 36rpx 36rpx 20rpx 36rpx;
    .search-find-head-title {
      font-size: 34rpx;
      font-weight: 500;
      color: #333333;
    }
    .search-find-head-refresh {
      display: flex;
      align-items: center;
      color: #6b6b6b;
      font-size: 24rpx;
    }
  }
  .search-find-content {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    padding: 0 36rpx;
    .search-find-content-li {
      box-sizing: border-box;
      max-width: calc(100% - 40rpx);
      padding-right: 20rpx;
      margin-top: 16rpx;
      width: 50%;
      display: flex;
      align-items: center;
      font-size: 28rpx;
      font-weight: 400;
      color: #333;
      .icon-box {
        position: relative;
        .icon-text {
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          text-align: center;
          color: #fff;
          font-size: 20rpx;
        }
      }
    }
  }
  .search-find-title {
    padding: 24rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 30rpx;
    color: #333;
    font-weight: 600;
  }
  .search-find-list {
    .search-find-type {
      padding-left: 48rpx;
      color: #666;
      font-size: 28rpx;
      margin-bottom: 24rpx;
    }
    .search-find-tags {
      padding: 0 24rpx 0 48rpx;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      .search-find-tag-box {
        width: 25%;
        margin-bottom: 24rpx;
        .search-find-tag {
          width: 90%;
          padding: 6rpx 0;
          text-align: center;
          background: #efefef;
          border-radius: 30rpx;
          color: #666;
          font-size: 24rpx;
        }
      }
    }
  }

  .search-find-banner {
    padding: 36rpx;

    .banner {
      height: calc((100vw - 36rpx * 2) / 16 * 9);
      border-radius: 16rpx;
      overflow: hidden;

      image {
        width: 100%;
        height: 100%;
      }
    }
  }
}
</style>
