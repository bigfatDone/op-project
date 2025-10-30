<template>
  <view class="op-search-associate">
    <view class="op-flex op-flex-1 op-flex-xy-center" :style="style">
      <u-search
        class="op-flex-1"
        :shape="shape"
        :bg-color="bgColor"
        :placeholder="placeholder"
        :focus="focus"
        v-model="searchText"
        @search="handlerSearch"
        @custom="handlerSearch"
        @clear="handlerSearch"
        @confirm="handlerSearch"
        @blur="handleBlur"
        @focus="handleFocus"
        @input="handleInput"
        :animation="animation"
        :show-action="showAction"
        :actionStyle="actionStyle"
      ></u-search>
      <view v-if="$slots.right" class="op-m-l-20">
        <slot name="right"></slot>
      </view>
    </view>
    <u-transition :customStyle="transitionCustomStyle" :show="associateShow" mode="fade-down">
      <view class="op-search-drop-down op-flex-y-center" :style="{ backgroundColor: bgColor }">
        <scroll-view class="op-flex-y-center" scroll-y>
          <view class="op-flex-xy-center" style="height: 100%" v-if="loading">
            <u-loading-icon color="#4367ff" v-if="loading"></u-loading-icon>
          </view>
          <template v-if="suggestions.length">
            <view class="associate-item" v-for="(item, index) in suggestions" :key="index">
              <view class="op-flex op-flex-y-center op-flex-between op-p-y-10">
                <template>
                  <slot name="associatePrepend" :item="item"></slot>
                </template>
                <view class="associate-content op-flex-1">
                  <view class="op-flex op-flex-y-center op-flex-between">
                    <text @click="handleSelect(item)">{{ item[associateKey] }}</text>
                    <u-icon
                      name="plus-circle"
                      v-if="item.type === 'tag'"
                      color="#4367ff"
                      size="26"
                      @click="handleComposeAdd(item)"
                    ></u-icon>
                  </view>
                </view>
                <template>
                  <slot name="associateAppend" :item="item"></slot>
                </template>
              </view>
              <u-line color="#EAEAEA" v-if="index !== suggestions.length - 1" />
            </view>
          </template>
          <view v-else-if="!loading" class="op-flex-xy-center" style="height: 150rpx; font-size: 28rpx; color: rgb(192, 196, 204)">
            没有数据
          </view>
          <view class="compose-tags" v-if="composes.length">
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
          <view class="op-m-t-20 op-flex-x-center" v-if="showAction2">
            <view class="associate-btn" @click="onComposeSearch">搜索</view>
          </view>
        </scroll-view>
      </view>
    </u-transition>
  </view>
</template>

<script>
/**
 * 基于u-search改造的输入匹配数据建议
 * 搜索功能查看 src/components/op-search 组件
 * props:
 *  fetchSuggestions：是一个返回输入建议的方法属性，如 fetchSuggestions(searchString, cb)
 *  在该方法中你可以在你的输入建议数据准备好时通过 cb(data) 返回到 op-search-associate 组件中
    async fetchSuggestions(searchString, cb) {
      // 小程序下的this指向在回调里有问题 这里先简单处理下 也就意味着本组件只能在最顶层页面使用
      let self = this
      /x #ifdef MP-WEIXIN x/
      self = this.$root
      /x #endif x/
      // 通过接口过滤
      const { status, data, message } = await self.$http('case/queryLinkageCase', { caseName: searchString })
      if (!status) {
        cb([])
        self.$Toast(message || '数据获取失败')
        return
      }
      const filterDataList = (data || []).reduce((prev, next) => {
        prev.push({
          ...next,
          content: next.name
        })
        return prev
      }, [])
      cb(filterDataList)

      // 通过本地数据过滤
      const localList = [{a: 1},{a: 2},{a: 3}]
      const filterDataList = localList.reduce((prev, next) => {
        if ((next.a.includes(searchString)) {
          prev.push({
            ...next,
            content: `${next.a}`
          })
        }
        return prev
      }, [])
      cb(filterDataList)
    }
 *  associateKey: 建议数据展示字段 默认 content
 * Events:
 *  onSelect：点击匹配建议数据时触发，返回完整data
 * slots：
 *  associatePrepend：插入内容前面 slotProps.item 返回建议数据项
 *  associateAppend：插入内容后面 slotProps.item 返回建议数据项
 * 使用：
    <sl-search-associate
      placeholder="搜索名称"
      @onSearch="onSearch"
      @onSelect="onSelect"
      associateKey="content"
      :fetch-suggestions="fetchSuggestions"
    >
      <template #associatePrepend="slotProps">
        <view>
          <u-tag :text="slotProps.item.typeName" plain size="mini" type="warning"></u-tag>
        </view>
      </template>
    </sl-search-associate>
 */
import { objectToStyle, isArray } from '@/utils/tools.js'
import debounce from 'lodash.debounce'

export default {
  props: {
    value: {
      type: String,
      default: ''
    },
    focus: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: '请输入搜索项'
    },
    // 搜索框形状
    shape: {
      type: String,
      default: 'round' //可选值square
    },
    // 搜索框容器样式
    padding: {
      type: String,
      default: '16rpx 24rpx'
    },
    // 搜索框容外层样式
    backgroundColor: {
      type: String,
      default: ''
    },
    // 搜索框背景颜色
    bgColor: {
      type: String,
      default: '#fff'
    },
    // 是否开启右边控件
    showAction: {
      type: Boolean,
      default: true
    },
    // 是否开启下边控件
    showAction2: {
      type: Boolean,
      default: true
    },
    // 是否聚焦时才显示
    animation: {
      type: Boolean,
      default: true
    },
    actionStyle: {
      type: Object,
      default: () => {}
    },
    vueEle: {
      type: Object,
      default: null
    },
    associateKey: {
      type: String,
      default: 'content'
    },
    // 是一个返回输入建议的方法属性，如 querySearch(queryString, cb)，在该方法中你可以在你的输入建议数据准备好时通过 cb(data) 返回到 autocomplete 组件中
    fetchSuggestions: {
      type: Function,
      default: () => {}
    }
  },
  data() {
    return {
      // 搜索内容
      searchText: '',
      loading: false,
      // 联想面板
      associateShow: false,
      composeShow: false,
      transitionCustomStyle: {
        position: 'absolute',
        top: '100rpx',
        left: 0,
        right: 0
      },
      suggestions: [],
      composes: [],
      debouncedGetData: null
    }
  },
  computed: {
    style() {
      return objectToStyle({
        padding: this.padding,
        'background-color': this.backgroundColor,
        'z-index': 10,
        position: 'relative'
      })
    }
  },
  watch: {
    value(data) {
      this.searchText = data
    },
    associateShow(data) {
      this.$emit('onAssociateChange', data)
    }
  },
  mounted() {
    this.debouncedGetData = debounce(this.getData, 200)
    this.searchText = this.value
  },
  methods: {
    // 开始搜索
    handlerSearch() {
      this.$emit('onSearch', this.searchText)
    },
    onComposeSearch() {
      this.$emit('onComposeSearch')
    },
    handleBlur() {
      this.$emit('onBlur', this.searchText)
    },
    handleFocus() {
      this.composeShow = false
      this.$emit('onFocus', this.searchText)
      this.debouncedGetData(this.searchText)
    },
    handleInput(value) {
      this.debouncedGetData(value)
    },
    // 清空搜索
    handlerClear() {
      this.searchText = ''
    },
    // 选择匹配的数据
    handleSelect(item) {
      this.$emit('onSelect', item)
      this.$nextTick((_) => {
        this.suggestions = []
        this.loading = false
        this.associateShow = false
      })
    },
    setComposes(data) {
      this.composes = data || []
    },
    handleComposeAdd(compose) {
      const isIsset = this.composes.some((item) => {
        if (item.code === compose.code) {
          return true
        }
        return false
      })
      if (!isIsset) {
        this.composes.push(compose)
      }
      this.$emit('onComposeAdd', compose)
    },
    handleComposeDelete(index = -1) {
      if (index > -1) {
        this.composes.splice(index, 1)
      } else {
        this.composes = []
      }
      this.$emit('onComposeDelete', index, false)
    },
    setSearchValue(value) {
      this.searchText = value || ''
    },

    getData(queryString) {
      if (!queryString) {
        this.suggestions = []
        this.loading = false
        this.associateShow = false
        return
      }
      this.loading = true
      this.associateShow = true
      this.suggestions = []
      this.fetchSuggestions(queryString, (suggestions) => {
        this.loading = false
        if (isArray(suggestions)) {
          this.suggestions = suggestions
        } else {
          console.error('suggestions不是数组')
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.op-search-associate {
  position: relative;
  z-index: 1000;
  .op-search-drop-down {
    box-shadow: 0px 0px 16rpx 0px rgba(183, 183, 183, 0.5);
    padding: 12rpx;
    .associate-content {
      padding: 0 12rpx;
      font-size: 26rpx;
      font-weight: 400;
    }
  }
}
.associate-btn {
  width: 120rpx;
  text-align: center;
  padding: 8rpx 20rpx;
  color: #fff;
  font-size: 28rpx;
  border-radius: 10rpx;
  background-color: $u-primary;
}
.compose-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  .compose-tag {
    text-align: center;
    margin: 0 10rpx 0 0rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>
