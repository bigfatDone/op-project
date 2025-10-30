<template>
  <!-- #ifndef H5  -->
  <view class="component__navbar">
    <u-navbar
      :title="pageTitle"
      :autoBack="false"
      :fixed="fixed"
      :placeholder="placeholder"
      :bgColor="transparentBg ? 'transparent' : styleOptions.bgColor"
      :titleStyle="{
        color: styleOptions.titleColor,
        fontSize: styleOptions.titleSize,
        width: '350rpx'
      }"
    >
      <view class="left-content op-flex-xy-center op-flex-between" :style="leftContentStyle" slot="left">
        <!-- 容器的border 为了兼容处理细边框 -->
        <view
          class="left-content--border"
          :style="{ borderColor: styleOptions.leftBorderColor }"
          v-if="showBackBtn || showHomeBtn || showSearchBtn"
        ></view>
        <sl-icon
          v-if="showBackBtn"
          name="icon-fanhui"
          :size="styleOptions.iconSize"
          :color="styleOptions.iconColor"
          @click="routeBack()"
          bold
        ></sl-icon>
        <u-line
          v-if="showBackBtn && (showHomeBtn || showSearchBtn)"
          direction="column"
          color="#E0E0E0"
          :hairline="false"
          length="29rpx"
          margin="0 12rpx"
        ></u-line>
        <sl-icon
          v-if="showHomeBtn"
          name="icon-shouye"
          :size="styleOptions.iconSize"
          :color="styleOptions.iconColor"
          @click="toHome()"
          bold
        ></sl-icon>
        <u-line
          v-if="showBackBtn && showSearchBtn"
          direction="column"
          color="#E0E0E0"
          :hairline="false"
          length="29rpx"
          margin="0 12rpx"
        ></u-line>
        <sl-icon
          v-if="showSearchBtn"
          name="icon-sousuo"
          :size="styleOptions.iconSize"
          :color="styleOptions.iconColor"
          @click="toSearch()"
          bold
        ></sl-icon>
      </view>
    </u-navbar>
  </view>
  <!-- #endif  -->
</template>

<script>
import { objectToStyle, decodeURIComponentString, btnCollector } from '@/utils/tools'
import { switchTab, getCurrentPageInfo, getCurPage, setPageColor } from '@/utils/uniapi'
let menuButtonClient = {
  left: 0,
  right: 0,
  width: 0,
  height: 0
}
/* #ifdef MP-WEIXIN */
menuButtonClient = wx.getMenuButtonBoundingClientRect()
/* #endif */
// 浅色模式
const lightStyle = {
  bgColor: '#fff', // 导航栏背景颜色
  leftBgColor: '#fff', // 左边模块背景颜色
  leftBorderColor: '#e0e0e0', // 左边模块边框颜色
  iconColor: '#333', // 左边模块ICON颜色
  iconSize: '32rpx', // 左边模块ICON大小
  titleColor: '#303133', // 标题颜色
  titleSize: '28rpx' // 标题大小
}
// 深色模式
const darkStyle = {
  bgColor: '#4378FF',
  leftBgColor: 'rgba(0, 0, 0, 0.5)',
  leftBorderColor: 'rgba(0, 0, 0, 0.5)',
  iconColor: '#fff',
  iconSize: '32rpx',
  titleColor: '#fff',
  titleSize: '28rpx'
}
export default {
  props: {
    // 标题
    title: {
      type: [String, Number],
      default: ''
    },
    // 上一页路由名
    prevRoute: {
      type: String,
      default: ''
    },
    // 回到上一页
    showBackBtn: {
      type: Boolean,
      default: true
    },
    // 回到首页
    showHomeBtn: {
      type: Boolean,
      default: true
    },
    // 跳转到全局搜索
    showSearchBtn: {
      type: Boolean,
      default: true
    },
    // 搜索类型 重要！！！全局搜索对应的业务模块，为空则定位到第一个tab
    searchType: {
      type: String,
      default: ''
    },
    // 是否固定在顶部
    fixed: {
      type: Boolean,
      default: true
    },
    // 固定在顶部时，是否生成一个等高元素，以防止塌陷
    placeholder: {
      type: Boolean,
      default: true
    },
    // 如果需要自定义参数 请传入替换的参数 #lightStyle #darkStyle
    customStyle: {
      type: Object,
      default: () => ({})
    },
    // 是否透明背景
    transparentBg: {
      type: Boolean,
      default: false
    },
    // 风格 dark/light
    type: {
      type: String,
      default: 'light'
    },
    // 点击返回图标，是否自动返回, 为false时返回customBack事件 $emit('customBack')
    autoBack: {
      type: Boolean,
      default: true
    },
    // 自定义控制pagebarstyle
    customPageBar: {
      type: Boolean,
      default: true
    },
    // 优先取组件标题
    priorityComponentTitle: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      tagList: [],
      pagesQuery: null
    }
  },
  computed: {
    styleOptions() {
      if (this.type === 'light') {
        return {
          ...lightStyle,
          ...this.customStyle
        }
      } else if (this.type === 'dark') {
        return {
          ...darkStyle,
          ...this.customStyle
        }
      }
      return lightStyle
    },
    leftContentStyle() {
      return objectToStyle({
        height: `${menuButtonClient.height - 1}px`,
        backgroundColor: this.styleOptions.leftBgColor
      })
    },
    pageTitle() {
      // 优先取组件标题
      if (this.priorityComponentTitle) {
        if (this.title) {
          return decodeURIComponentString(this.title)
        } else {
          return getCurrentPageInfo()?.title || '导购工具'
        }
      }
      // 优先级: url参数title > 组件传入title > 页面pages.json配置title
      if (this?.pagesQuery?.title) {
        return decodeURIComponentString(this?.pagesQuery?.title)
      } else if (this.title) {
        return decodeURIComponentString(this.title)
      } else {
        return getCurrentPageInfo()?.title || '导购工具'
      }
    }
  },
  mounted() {
    const curPage = getCurPage()
    this.pagesQuery = curPage?.options || {}
    let fontColor = '#000000'
    if (this.type === 'dark') {
      fontColor = '#ffffff'
    }
    if (this.customPageBar) {
      setPageColor(this.styleOptions.bgColor, fontColor)
    }
  },
  methods: {
    decodeURIComponentString,
    routeBack() {
      btnCollector('sale-tool-navbar-back')
      if (!this.autoBack) {
        this.$emit('customBack')
        return
      }
      if (this.prevRoute) {
        // 知学堂返回特殊处理
        this.prevRoute !== 'home' && this.$jumpTo({ name: this.prevRoute, type: 'redirectTo' })
        this.prevRoute === 'home' && this.toHome()
        return
      }
      this.$back()
    },
    toHome() {
      btnCollector('sale-tool-navbar-home')
      if (!this.autoBack) {
        this.$emit('customHome')
        return
      }
      switchTab('home')
    },
    toSearch() {
      btnCollector('sale-tool-navbar-search')
      this.$jumpTo({
        name: 'overall-search',
        params: {
          type: this.searchType
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.component__navbar {
  z-index: 199;
  color: #333;
  .u-navbar {
    /deep/ .u-navbar--fixed {
      z-index: 199 !important;
    }
    /deep/ .u-fixed {
      z-index: 199 !important;
    }
  }
  .left-content {
    position: relative;
    border-radius: 100rpx;
    padding: 0 16rpx;
    .left-content--border {
      width: 200%;
      height: 200%;
      position: absolute;
      bottom: 0;
      left: 0;
      border: 1rpx solid #000;
      transform: scale(0.5);
      transform-origin: left bottom;
      border-radius: 999rpx;
      box-sizing: border-box;
    }
  }
}
</style>
