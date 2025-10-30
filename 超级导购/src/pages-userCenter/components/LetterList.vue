<template>
  <view class="op_main op_flex op-flex-column op_height100 op-bg-color">
    <!-- 顶部 -->
    <view class="op_flex op-flex-column top_box" v-if="isHaveTop">
      <slot name="top" />
    </view>
    <scroll-view class="op_flex1" :style="scrollHeight" scroll-y @scrolltolower="scrolltolower" :scroll-into-view="selectorId">
      <template v-if="listIsShow">
        <!-- 左边列表 -->
        <view class="op_col_12 leftList op_padding_right2" :class="{ op_padding_bottom4: isHaveFoot }">
          <!-- <ul class="op_col_12" v-if="letterDataList.length">
            <li :id="letterTitle" class="op_col_12" v-for="(letterTitle, letterIndex) in letterDataList" :key="letterIndex">
              <slot name="list" :letterTitle="letterTitle" :letterArray="letterObjectList[letterTitle]" :letterIndex="letterIndex" />
            </li>
          </ul>
          <NoData desc="这里没有数据了哦" :isLoading="false" v-else /> -->
          <slot name="list" />
          <!-- 底部按钮 -->
          <view class="op_position_fixed op_zindex9999 op_bottom_left0 op_width_100 op-bg-fff op_padding05" v-if="isHaveFoot">
            <slot name="foot" />
          </view>
        </view>
        <!-- 字母表 -->
        <view
          class="op_position_fixed op_zindex999 op_top_right0 op-bg-fff rightList"
          :style="topBoxHeight + scrollHeight"
          v-if="letterDataList.length"
        >
          <view class="op_col_12 op_flex op-flex-column op_flex_center op_text_center op_overflow_yscroll" :style="letterHeight">
            <ul class="op_flex op-flex-column">
              <li class="op_flex" v-for="(title, index) in letterDataList" :key="index" @tap="showLetter(index)">
                <text>{{ title }}</text>
              </li>
            </ul>
          </view>
        </view>
      </template>
      <NoData :desc="!listIsShow ? '数据加载中..' : '暂无数据'" :isLoading="!listIsShow" v-else />
    </scroll-view>
  </view>
</template>

<script>
import CommonMixin from '../static/mixins/CommonMixin'
import NoData from './NoData'

const letterData = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

// 删除无数的项
// this.$nextTick(() => {
//   for (const key in this.letterObjectList) {
//     if (Object.hasOwnProperty.call(this.letterObjectList, key)) {
//       const element = this.letterObjectList[key]
//       if (!element.length) {
//         const targetIndex = this.letterDataList.indexOf(key)
//         this.letterDataList.splice(targetIndex, 1)
//       }
//     }
//   }
// })

export default {
  name: 'LetterList',
  components: {
    NoData
  },
  mixins: [CommonMixin],
  props: {
    // 列表是否显示
    listIsShow: {
      type: Boolean,
      default: false
    },
    // 是否有顶部
    isHaveTop: {
      type: Boolean,
      default: false
    },
    // 顶部高度
    topHeight: {
      type: Number,
      default: 0
    },
    // 是否有底部
    isHaveFoot: {
      type: Boolean,
      default: false
    },
    // 字母数据列表
    letterDataList: {
      type: Array,
      default() {
        return letterData.split('')
      }
    },
    // 字母对应数据列表
    letterObjectList: {
      type: Object,
      default() {
        return {}
      }
    },
    letterMarginHeight: {
      type: Number,
      default: 80
    },
    noDataIsFilter: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      topBoxHeight: '',
      scrollHeight: '',
      letterHeight: '',
      selectorId: ''
    }
  },
  computed: {},
  mounted() {
    this.initStart()
  },
  methods: {
    showLetter(index) {
      this.selectorId = this.letterDataList[index]
      uni.showToast({ title: this.selectorId, icon: 'none' })
    },
    scrolltolower() {
      // console.log(this)
      // todo 滚动
    },
    async getTopHeight() {
      const topBox = await this.getSelectorInfo('.top_box')
      const topBoxHeight = topBox[0]?.height || this.topHeight
      this.topBoxHeight = `top:${topBoxHeight}px!important;`
      const scrollHeight = this.systemInfo.windowHeight - topBoxHeight
      this.scrollHeight = `height:${scrollHeight}px!important;`
      this.letterHeight = `height:${scrollHeight - this.letterMarginHeight}px!important;margin:${
        this.letterMarginHeight / 2
      }px 0!important;`
    },
    async initStart() {
      await this.getTopHeight()
    }
  }
}
</script>
<style lang="scss">
@import '../scss/iconfont.css';
@import '../scss/base_reset.css';
@import '../scss/op_flex.scss';
@import '../scss/op_base.scss';

.search_box {
  border: 1px solid #4477bc;
  border-radius: 1em;
}
.rightList {
  width: 2em;
}
</style>
