<template>
  <view class="op-bg-fff">
    <sl-search-associate
      placeholder="搜索案例名称/标签"
      @onSearch="onSearch"
      @onSelect="onSelect"
      @onComposeAdd="handleComposeAdd"
      @onComposeDelete="handleComposeDelete"
      @onComposeSearch="onComposeSearch"
      @onAssociateChange="associateChange"
      :showAction="false"
      backgroundColor="#f5f5f5"
      bgColor="#fff"
      :value="searchText"
      :focus="focus"
      class="op-case-search"
      :fetch-suggestions="fetchSuggestions"
      ref="opSearchRef"
    >
      <template #right>
        <view class="op-color-666" @click="cancelSearch">取消</view>
      </template>
      <template #associatePrepend="{ item }">
        <view>
          <u-tag v-if="item.type === 'case'" :text="item.typeName" size="mini"></u-tag>
          <u-tag v-if="item.type === 'tag'" :text="item.typeName" plain size="mini"></u-tag>
        </view>
      </template>
    </sl-search-associate>
    <u-transition :show="composeShow" mode="fade-down">
      <view class="op-search-drop-down">
        <view class="compose-tags">
          <view v-for="(item, index) in composes" :key="index" class="compose-tag">
            <u-tag
              :text="item.name"
              size="mini"
              plain
              closable
              @click="handleComposeDelete(index)"
              @close="handleComposeDelete(index)"
            ></u-tag>
          </view>
        </view>
        <view class="op-p-l-20" v-if="relationTags.length">
          <view class="op-font-28 op-color-666 op-m-y-20">组合推荐:</view>
          <view class="compose-tags">
            <view v-for="(item, index) in relationTags" :key="index" class="compose-tag">
              <u-tag :text="item.name" size="mini" plain @click="handleComposeAdd(item, true)"></u-tag>
            </view>
          </view>
        </view>
        <view class="op-flex op-flex-xy-center op-m-y-20" v-if="!associateShow">
          <view class="compose-btn compose-clear op-m-r-20" @click="handleComposeDelete" v-if="composes.length">一键清空</view>
          <view class="compose-btn" @click="onComposeSearch">搜索</view>
        </view>
      </view>
      <u-line color="#EAEAEA" />
    </u-transition>
    <view class="storage-ul" v-if="storageList.length">
      <view v-for="(item, index) in storageList" :key="index">
        <view class="storage-li" v-if="index < showStorageLength">
          <u-icon name="clock" color="#666" size="20"></u-icon>
          <text class="storage-text" @click="onSearch(item)">{{ item }}</text>
          <view class="op-p-l-20" @click="clearStorage(index)">
            <u-icon name="close" color="#666" size="20"></u-icon>
          </view>
        </view>
      </view>
      <view class="storage-toggle" @click="handleStorageToggle" v-if="storageList.length > 3">
        <text>{{ storageToggle ? '收起' : '展开' }}历史搜索记录</text>
        <view class="op-p-l-20" @click="clearStorage" v-if="storageToggle">
          <u-icon name="trash" color="#999" size="20"></u-icon>
        </view>
      </view>
    </view>
    <!-- <u-line color="#EAEAEA" v-if="storageList.length" />
    <view class="hot-box">
      <view class="hot-head">
        <view>热门搜索</view>
        <i class="iconfont icon-shuaxin" @click="getSearchHots"></i>
      </view>
      <view class="hot-ul">
        <view class="hot-li" v-for="(item, index) in hotList" :key="index" @click="handleHotSearch(item)">
          <text>{{ item.caseName || item.tagName }}</text>
          <i class="iconfont icon-fire" v-if="item.hot"></i>
          <i class="iconfont icon-xin" v-if="item.new"></i>
        </view>
      </view>
    </view> -->
  </view>
</template>

<script>
const LOCAL_CASE_SEARCH_KEYWORD = 'local_case_search_keyword'
const LOCAL_CASE_COMPOSE = 'local_case_compose'

import { deepClone } from '@/utils/tools'
import { asyncdDelay } from '@/utils/tools.js'

export default {
  data() {
    return {
      showStorageUl: false,
      storageToggle: false,
      associateShow: false,
      showStorageLength: 3,
      caseTagsList: [],
      storageList: [],
      hotList: [],
      composes: [],
      relationTags: [],
      params: {
        searchStr: '',
        type: '',
        caseTags: [],
        searchType: '1',
        pageSize: 20,
        pageNo: 1
      },
      hotParams: {
        pageNo: 1,
        pageSize: 8,
        businessType: 'CASE'
      },
      searchText: '',
      focus: false,
      brand: '',
      category: ''
    }
  },
  computed: {
    composeShow() {
      return !!this.composes.length
    }
  },
  methods: {
    // 获取案例库搜索模块标签
    async getCaseTags() {
      try {
        const { status, data, message } = await this.$http('case/getLocalCaseTags')
        if (!status) {
          this.$Toast(message || '标签获取失败')
          return
        }
        const tags = (data || []).reduce((prev, next) => {
          if (next.brand === this.brand && next.category === this.category) {
            prev = next.caseTagGroups
          }
          return prev
        }, [])
        const caseTagsData = (tags || []).reduce(
          (prev, next) => {
            if (next.caseTags && next.caseTags.length) {
              prev.caseTagsGroup.push({
                ...next,
                name: next.groupName
              })
              prev.caseTagsList.push(
                ...next.caseTags.map((item) => {
                  item.groupCode = next.groupCode
                  item.groupName = next.groupName
                  return item
                })
              )
            }
            return prev
          },
          { caseTagsGroup: [], caseTagsList: [] }
        )
        this.caseTagsList = caseTagsData.caseTagsList
      } catch (error) {
        console.error(error)
      }
    },
    async getRelationTag(groupCode, code) {
      try {
        const { status, data, message } = await this.$http('case/getRelationTag', { groupCode, code }, { loading: '请求数据中' })
        if (!status) {
          this.$Toast(message || '标签获取失败')
          return
        }
        this.relationTags = data.filter((item) => {
          return !!item.name
        })
      } catch (error) {
        console.error(error)
      }
    },
    // 获取组合推荐
    async getSearchHots() {
      try {
        const { status, data, message } = await this.$http('case/getSearchHots', this.hotParams, { loading: '请求数据中' })
        if (!status) {
          this.$Toast(message || '获取失败')
          return
        }
        this.hotList = data.records.map((item) => {
          const obj = {}
          // 有案例id就是搜索案例
          if (item.caseId) {
            obj.type = 'case'
          }
          // 没有案例id,只有案例名就模糊搜索
          if (!item.caseId && item.caseName) {
            obj.type = 'name'
          }
          if (item.tagCode) {
            obj.type = 'tag'
          }
          if (item.viewNum && item.viewNum > 50) {
            obj.hot = true
          }
          if (item.createDt && new Date().getTime() - item.createDt < 86400000 * 7) {
            obj.new = true
          }
          return {
            ...item,
            ...obj
          }
        })
      } catch (error) {
        console.error(error)
      }
    },
    associateChange(data) {
      this.associateShow = data
    },
    // 输入框搜索 change
    onSearch(val) {
      const key = val.trim()
      if (!key) {
        return
      }
      const keyword = deepClone(this.storageList)
      // 匹配相同项
      let issetIndex = -1
      keyword.forEach((item, index) => {
        if (item === key) {
          issetIndex = index
        }
      })
      // 如果存在相同项就删除，否则删除最后一位，在第一位插入
      if (issetIndex > -1) {
        keyword.splice(issetIndex, 1)
        keyword.unshift(key)
      } else {
        keyword.unshift(key)
        if (keyword.length >= 9) {
          keyword.pop()
        }
      }
      this.searchText = key
      uni.setStorageSync(LOCAL_CASE_SEARCH_KEYWORD, keyword)
      this.storageList = keyword
      this.params.searchStr = key
      this.goBackSearch()
    },
    onComposeSearch() {
      if (this.composes.length) {
        this.resetParams()
        this.composes.forEach((item) => {
          this.params.caseTags.push({
            groupCode: item.groupCode,
            code: item.code
          })
        })
        this.goBackSearch()
      } else {
        this.$refs.opSearchRef.handlerSearch()
      }
    },
    cancelSearch() {
      this.composes = []
      uni.setStorageSync(LOCAL_CASE_COMPOSE, [])
      this.resetParams()
      this.goBackSearch()
    },
    // 后退并搜索
    goBackSearch() {
      const data = {
        searchText: this.composes.length ? '' : this.searchText,
        params: this.params,
        caseTags: this.composes
      }
      uni.$emit('local_case_search', data)
      uni.navigateBack()
    },
    handleHotSearch(data) {
      this.resetParams()
      switch (data.type) {
        case 'case':
          this.params.caseIds = [data.caseId]
          break
        case 'tag':
          this.params.caseTags.push({
            groupCode: data.tagTypeCode || data.groupCode,
            code: data.tagCode
          })
          break

        case 'name':
          this.params.name = data.caseName
          break
        default:
          this.params.name = data.caseName
      }
      this.goBackSearch()
    },
    resetParams() {
      this.params = {
        searchStr: '',
        type: '',
        caseTags: [],
        searchType: '1',
        pageSize: 20,
        pageNo: 1
      }
      this.searchText = ''
      this.$refs.opSearchRef && this.$refs.opSearchRef.handlerClear()
    },
    // 点击匹配数据搜索单个案例或标签
    async onSelect(data) {
      if (!data) {
        return
      }
      this.composes = []
      uni.setStorageSync(LOCAL_CASE_COMPOSE, [])
      this.resetParams()
      if (data.type === 'case') {
        this.params.caseIds = [data.id]
      } else if (data.type === 'tag') {
        this.params.caseTags.push({
          groupCode: data.groupCode,
          code: data.code
        })
      }
      this.searchText = data.content
      this.goBackSearch()
    },
    // 过滤筛选数据
    async fetchSuggestions(queryString, cb) {
      let self = this
      /* #ifdef MP-WEIXIN */
      self = this.$root
      /* #endif */
      try {
        // const { status, data, message } = await self.$http('case/queryLinkageCase', { caseName: queryString, types: 'HOUSE' })
        // if (!status) {
        //   cb([])
        //   self.$Toast(message || '数据获取失败')
        //   return
        // }
        // 案例数据过滤
        // const filterCaseList = (data || []).splice(0, 3).reduce((prev, next) => {
        //   prev.push({
        //     ...next,
        //     type: 'case',
        //     typeName: '案例',
        //     content: next.name
        //   })
        //   return prev
        // }, [])
        // 标签数据过滤
        const filterCaseTagsList = (self.caseTagsList || []).reduce((prev, next) => {
          if ((next.name.includes(queryString) || next.groupName.includes(queryString)) && prev.length < 6) {
            prev.push({
              ...next,
              type: 'tag',
              typeName: '标签',
              content: `${next.groupName}・${next.name}`
            })
          }
          return prev
        }, [])
        // cb([...filterCaseList, ...filterCaseTagsList])
        cb(filterCaseTagsList)
      } catch (error) {
        console.error('案例名称联动查询', error)
      }
    },
    handleStorageToggle() {
      this.storageToggle = !this.storageToggle
      if (this.storageToggle) {
        this.showStorageLength = 8
      } else {
        this.showStorageLength = 3
      }
    },
    clearStorage(i = -1) {
      if (i > -1) {
        const keyword = deepClone(this.storageList)
        keyword.splice(i, 1)
        uni.setStorageSync(LOCAL_CASE_SEARCH_KEYWORD, keyword)
        this.storageList = keyword
      } else {
        uni.removeStorageSync(LOCAL_CASE_SEARCH_KEYWORD)
        this.storageList = []
      }
    },
    handleComposeAdd(compose, relation = true) {
      const isIsset = this.composes.some((item) => {
        if (item.code === compose.code) {
          return true
        }
        return false
      })
      if (!isIsset) {
        this.composes.push(compose)
        this.params.caseTags.push({
          code: compose.code,
          groupCode: compose.groupCode
        })
      }
      // relation && this.getRelationTag(compose.groupCode, compose.code)
      // this.associateShow = false
    },
    handleComposeDelete(index = -1, type = true) {
      if (index > -1) {
        this.composes.splice(index, 1)
      } else {
        this.composes = []
      }
      type && this.$refs.opSearchRef && this.$refs.opSearchRef.setComposes(this.composes)
    }
  },
  onShow() {
    const keyword = uni.getStorageSync(LOCAL_CASE_SEARCH_KEYWORD)
    if (keyword) {
      this.storageList = keyword
    }
  },
  async onLoad(query) {
    this.getCaseTags()
    // this.getSearchHots()
    this.composes = uni.getStorageSync(LOCAL_CASE_COMPOSE) || []
    this.$nextTick(() => {
      this.$refs.opSearchRef && this.$refs.opSearchRef.setComposes(this.composes)
      // if (this.composes.length) {
      //   const { groupCode, code } = this.composes[this.composes.length - 1]
      //   this.getRelationTag(groupCode, code)
      // }
    })
    query.keyword && (this.searchText = query.keyword)
    this.brand = query?.brand || ''
    this.category = query?.category || ''
    await asyncdDelay(100)
    this.focus = true
  }
}
</script>

<style lang="scss" scoped>
.storage-ul {
  background-color: #fff;
  color: #666;
  font-size: 30rpx;
  .storage-li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12rpx 24rpx;
    .storage-text {
      padding-left: 24rpx;
      flex: 1;
    }
  }
  .storage-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 12rpx 0;
    text-align: center;
    color: #999;
    font-size: 30rpx;
    font-weight: 400;
  }
}
.compose-btn {
  width: 120rpx;
  text-align: center;
  padding: 10rpx 20rpx;
  color: #fff;
  font-size: 28rpx;
  border-radius: 10rpx;
  background-color: $u-primary;
}
.compose-clear {
  background: #ccc;
}
.compose-tags {
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  .compose-tag {
    text-align: center;
    margin: 0 10rpx 10rpx 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
.hot-box {
  .hot-head {
    padding: 36rpx 24rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 30rpx;
    color: #666;
    .iconfont {
      color: #999;
      font-size: 40rpx;
    }
  }
  .hot-ul {
    .hot-li {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      padding: 20rpx 36rpx;
      color: #333;
      font-size: 32rpx;
      font-weight: 400;
      .iconfont {
        font-size: 46rpx;
        margin-left: 24rpx;
      }
      .icon-fire {
        color: #dd5769;
      }
      .icon-xin {
        color: #4175f5;
      }
    }
  }
}
</style>
