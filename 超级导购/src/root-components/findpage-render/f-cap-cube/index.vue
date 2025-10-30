<template>
  <div :class="[styles.marginX ? 'op-p-x-lg' : '']">
    <div class="cap-cube-wrap" :style="[getWrapStyle()]">
      <div v-for="(item, index) in renderProductList" :key="index" class="op-absolute cap-cube-item op-flex" :style="[getMainStyle(item)]">
        <!-- 自定义渲染器 Start -->
        <FindpageRender
          :item="children[index].children[0]"
          class="cap-cube-item-wrap"
          :style="{ 'border-radius': children[index].children[0].styles && children[index].children[0].styles.radius ? '16rpx' : '0' }"
          :callingCardInfo="callingCardInfo"
          :selectBrand="selectBrand"
          :mtdsUserId="mtdsUserId"
          :itemHeight="itemUnitH * item.height"
        ></FindpageRender>
        <!-- 自定义渲染器 End -->
      </div>
    </div>
  </div>
</template>

<script>
import { handlePath, isNumber, removeURLParameter } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'

const curAppid = env.appid

import FindpageRender from '../index.vue'

export default {
  name: 'DiscoveryCapCube',
  components: { FindpageRender },
  props: {
    component: {
      type: String,
      default: ''
    },
    styles: {
      type: Object,
      default: () => ({})
    },
    cube: {
      type: Object,
      default: () => ({})
    },
    children: {
      type: Array,
      default: () => []
    },
    callingCardInfo: {
      type: Object,
      default: () => {}
    },
    selectBrand: {
      type: String,
      default: ''
    },
    mtdsUserId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE
    }
  },
  computed: {
    renderProductList() {
      return this.cube?.list
    },
    pagePadding() {
      return this.styles.marginX ? 24 : 0
    },
    // 单项间距
    margin() {
      return 16
    },
    // 系统配置高度
    containerHeight() {
      return this?.cube?.containerHeight || 590
    },
    // 单元块宽度
    itemUnitW() {
      return (750 - this.pagePadding * 2) / 6
    },
    // 单元块尺高度
    itemUnitH() {
      return (this.containerHeight - this.margin) / 6
    },
    // 容器宽度
    wrapHeight() {
      return this.cube.row * this.itemUnitH
    }
  },

  methods: {
    handlePath,
    unit(target) {
      return `${target}rpx`
    },
    // 容器样式
    getWrapStyle() {
      const result = {}

      if (this.cube.list.length > 0) {
        result.height = this.unit(this.wrapHeight)
      } else {
        result.height = this.unit(190)
      }

      return result
    },

    // 主体样式
    getMainStyle(styles) {
      const result = {}

      Object.keys(styles).map((key) => {
        let tmep = styles[key] * this.itemUnitW
        if (['height', 'top', 'bottom'].includes(key)) {
          tmep = styles[key] * this.itemUnitH
        }
        switch (key) {
          case 'top': {
            const paddingTop = tmep === 0 ? 0 : this.margin / 2
            result.paddingTop = this.unit(paddingTop)
            break
          }
          case 'left': {
            const paddingLeft = tmep === 0 ? 0 : this.margin / 2
            result.paddingLeft = this.unit(paddingLeft)
            break
          }
          case 'bottom': {
            const paddingBottom = tmep === 0 || tmep === this.wrapHeight ? 0 : this.margin / 2
            result.paddingBottom = this.unit(paddingBottom)
            break
          }
          case 'right': {
            const paddingRight = tmep === 0 || tmep === 750 - this.pagePadding * 2 ? 0 : this.margin / 2
            result.paddingRight = this.unit(paddingRight)
            break
          }

          default:
            break
        }
        if (isNumber(+tmep)) {
          result[key] = this.unit(tmep)
        }
      })
      return result
    },
    jumpToDetail(index) {
      const item = this.renderProductList[index] || {}
      const curItem = this.swiperList[index] || {}
      const curCoverImg = removeURLParameter(this.handlePath(curItem?.image[0]?.url))
      const router = curItem?.jump?.router?.[curAppid] || {}
      const params = router?.query || {}
      const navigateType = router?.navigateType || 'navigateTo'
      if (!router?.path) {
        uni.previewImage({
          current: curCoverImg,
          urls: [curCoverImg]
        })
        return
      }
      if (navigateType === 'switchTab') {
        uni.switchTab({
          url: router.path
        })
        return
      }
      this.$jumpTo({ url: router.path, params, type: navigateType })
      console.log('jumpToDetail item', { ...item })
    }
  }
}
</script>

<style lang="scss" scoped>
.cap-cube-wrap {
  overflow: hidden;
  position: relative;

  .cap-cube-item {
    box-sizing: border-box;

    .cap-cube-item-wrap {
      width: 100%;
      height: 100%;
      overflow: hidden;

      .cap-cube-img {
        width: 100%;
        height: 100%;
      }
    }
  }
}
</style>
