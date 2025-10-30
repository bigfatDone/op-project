<template>
  <view class="sale-tool-case-filter" :style="transtionStyle" v-show="isShowMore">
    <view class="case-overlay" :style="{ opacity: overlayOpacity, top: navBoxHeight }"></view>
    <!-- 筛选类型模块 -->
    <view class="case-filter-position op-bg-fff shape-radius">
      <!--标签主模块-->
      <view class="case-filter-content conditions-panel">
        <view :key="index" v-for="(item, index) in gTags">
          <view class="condition op-flex op-flex-xy-center op-flex" v-if="item.tags.length">
            <view class="label">{{ item.name }}</view>
            <view class="scroll-view">
              <scroll-view style="width: 100%" :scroll-x="true">
                <view class="list op-flex">
                  <view
                    v-for="(child, childIndex) in item.tags"
                    :key="childIndex"
                    :class="[item.name === '状态' ? 'item-state' : 'item-default', 'item', child.checked ? 'active' : '']"
                    @click="handleTags(child, item.name, childIndex)"
                  >
                    {{ child.name }}
                  </view>
                </view>
              </scroll-view>
            </view>
          </view>
        </view>
      </view>

      <view class="tags-popup-foot">
        <view class="tags-popup-foot-btn reset" @click="handleReset()">重置</view>
        <view class="tags-popup-foot-btn confirm" @click="handleConfirm()">确定</view>
      </view>

      <view class="tags-popup-close" @click="handleCloseMore">
        <view class="popup-close">
          <u-icon name="close" size="22" color="#fff"></u-icon>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { objectToStyle } from '@/utils/tools'
export default {
  components: {},
  props: {
    // 加载loading
    loading: {
      type: String,
      default: ''
    },
    navBoxHeight: {
      type: String,
      default: '128rpx'
    }
  },
  data() {
    return {
      // 是否展示更多
      isShowMore: false,
      overlayOpacity: 0,
      dataList: [],
      lv1Checked: 0,
      lv2Checked: 0,
      gTags: [
        {
          name: '品牌',
          code: 'brand',
          tags: []
        },
        {
          name: '品类',
          code: 'category',
          tags: []
        },
        {
          name: '渠道',
          code: 'uCCodes',
          tags: []
        },
        {
          name: '状态',
          code: 'productStatuses',
          tags: [
            { code: '新品', name: '新品', checked: true },
            { code: '在售', name: '在售', checked: true },
            { code: '淘汰', name: '淘汰', checked: false }
          ]
        }
      ]
    }
  },
  computed: {
    transtionStyle() {
      return objectToStyle({
        position: 'fixed',
        top: this.navBoxHeight,
        left: 0,
        zIndex: 11,
        width: '100%'
      })
    }
  },
  watch: {
    isShowMore: {
      deep: true,
      handler(val) {
        this.$emit('showMoreChange', val)
        setTimeout(() => {
          this.overlayOpacity = val ? '0.5' : '0'
        }, 100)
      }
    }
  },
  async mounted() {
    this.dataList = await this.$storage.getItem('groupProductList')
    this.gTags[0].tags = this.dataList.map((item) => {
      return {
        name: item.name,
        code: item.code,
        checked: false
      }
    })
    const allObj = {
      name: '全部',
      code: 'all_brand',
      checked: true
    }
    this.gTags[0].tags.unshift(allObj)

    const channel_PLM_select = await this.$storage.getItem('channel_PLM_select')
    if (channel_PLM_select) {
      if (channel_PLM_select.brandName) {
        const index = this.gTags[0].tags.findIndex((item) => item.name === channel_PLM_select.brandName)
        if (index !== -1) {
          this.handleTags(this.gTags[0].tags[index], '品牌', index)
        }
      }
      if (channel_PLM_select.categoryName) {
        const index = this.gTags[1].tags.findIndex((item) => item.name === channel_PLM_select.categoryName)
        if (index !== -1) {
          this.handleTags(this.gTags[1].tags[index], '品类', index)
        }
      }
      if (channel_PLM_select.channelName) {
        const index = this.gTags[2].tags.findIndex((item) => item.name === channel_PLM_select.channelName)
        if (index !== -1) {
          this.handleTags(this.gTags[2].tags[index], '渠道', index)
        }
      }
    }

    this.handleConfirm()
  },
  methods: {
    // 同步延时
    asyncdDelay(ms = 1000) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(ms)
        }, ms)
      })
    },
    // 查看更多搜索
    async handleMore() {
      this.isShowMore = true
    },
    handleCloseMore() {
      this.isShowMore = false
    },
    // 清空搜索
    async handleReset() {
      this.lv1Checked = 0
      this.lv2Checked = 0
      this.gTags.forEach((item) => {
        if (item.name === '品牌') {
          item.tags.forEach((tag) => {
            if (tag.code === 'all_brand') {
              tag.checked = true
            } else {
              tag.checked = false
            }
          })
        } else if (item.name === '品类' || item.name === '渠道') {
          item.tags = []
        } else if (item.name === '状态') {
          item.tags.forEach((tag) => {
            if (tag.code === '新品' || tag.code === '在售') {
              tag.checked = true
            } else {
              tag.checked = false
            }
          })
        }
      })
    },
    // 确认搜索
    async handleConfirm() {
      const reqParams = this.getReqParams()
      this.$emit('confirm', reqParams)

      this.isShowMore = false
    },
    resetFirstLevelStatus(index) {
      const tags = this.gTags[index].tags
      tags.forEach((tag) => {
        tag.checked = false
      })
    },
    async handleTags(item, name = '', level) {
      if (this.loading === 'loading') {
        return
      }
      if (name === '品牌') {
        this.resetFirstLevelStatus(0)
        item.checked = true
        this.lv1Checked = level
        this.lv2Checked = 0
        if (level !== 0) {
          this.gTags[1].tags = this.dataList[this.lv1Checked - 1].childList.map((item) => {
            return {
              code: item.code,
              name: item.name,
              checked: false
            }
          })
          const allObj = {
            name: '全部',
            code: 'all_category',
            checked: true
          }
          this.gTags[1].tags.unshift(allObj)
          this.gTags[2].tags = []
        } else {
          this.gTags[1].tags = []
          this.gTags[2].tags = []
        }
      } else if (name === '品类') {
        this.resetFirstLevelStatus(1)
        item.checked = true
        this.lv2Checked = level
        if (level !== 0) {
          this.gTags[2].tags = this.dataList[this.lv1Checked - 1].childList[this.lv2Checked - 1].childList.map((item) => {
            return {
              code: item.code,
              name: item.name,
              productChannelList: item.productChannelList,
              checked: false
            }
          })
        } else {
          this.gTags[2].tags = []
        }
      } else {
        item.checked = !item.checked
      }
    },
    // 获取请求参数
    getReqParams() {
      // 获取渠道编码
      let channelCodes = []
      // 一级选中全部 获取所有渠道编码
      if (this.lv1Checked === 0) {
        this.dataList.forEach((item) => {
          if (item.childList && item.childList.length) {
            const categoryList = item.childList
            categoryList.forEach((item1) => {
              item1.childList.forEach((item2) => {
                if (item2.productChannelList && item2.productChannelList.length) {
                  channelCodes = channelCodes.concat(item2.productChannelList.map((item3) => item3.productChannelCode))
                }
              })
            })
          }
        })
      } else if (this.lv2Checked === 0) {
        // 二级选中全部
        const categoryList = this.dataList[this.lv1Checked - 1].childList
        categoryList.forEach((item1) => {
          item1.childList.forEach((item2) => {
            if (item2.productChannelList && item2.productChannelList.length) {
              channelCodes = channelCodes.concat(item2.productChannelList.map((item3) => item3.productChannelCode))
            }
          })
        })
      } else {
        let selectList = this.gTags[2].tags.filter((item) => item.checked)
        if (!selectList.length) {
          selectList = this.gTags[2].tags
        }
        selectList.forEach((item) => {
          channelCodes = channelCodes.concat(item.productChannelList.map((item1) => item1.productChannelCode))
        })
      }

      // 状态
      let productStatuses = this.gTags[3].tags.filter((item) => item.checked).map((item) => item.code)
      // 如果没有选中状态，则默认查所有
      if (!productStatuses.length) {
        productStatuses = this.gTags[3].tags.map((item) => item.code)
      }
      if (productStatuses.includes('在售')) {
        productStatuses.push('拟淘汰')
      }
      const reqParams = {
        // 渠道编码
        uCCodes: channelCodes,
        // 状态
        productStatuses: productStatuses.filter((item) => item !== '新品'),
        // 是否新增
        isNewProduct: productStatuses.includes('新品')
      }

      return reqParams
    }
  }
}
</script>
<style lang="scss" scoped>
.sale-tool-case-filter {
  box-sizing: border-box;

  position: relative;
  .case-filter-position {
    position: relative;
    z-index: 2;
  }
  .case-filter-content {
    box-sizing: content-box;
    position: relative;
    z-index: 199;
    overflow: hidden;
  }
}

.conditions-panel {
  .condition {
    height: 80rpx;
    padding: 0 24rpx;
  }
  .label {
    width: 96rpx;
    text-align: center;
    font-size: 24rpx;
    color: #333;
  }
  .scroll-view {
    width: calc(100% - 96rpx);
  }
  .list {
    padding: 0 12rpx;
  }
  .item {
    padding: 0 24rpx;
    text-align: center;
    height: 50rpx;
    line-height: 50rpx;
    font-size: 24rpx;
    color: #333;
    white-space: nowrap;
    margin-right: 10rpx;
    border-radius: 29rpx;
  }
  .item-default {
    &.active {
      background: #3278ff;
      color: #fff;
    }
  }
  .item-state {
    border: 2rpx solid #dadada;
    background: #fff;
    &.active {
      background: #f1f6ff;
      border: 2rpx solid #4378ff;
      color: #4378ff;
    }
  }
}
.shape-radius {
  border-bottom-left-radius: 30rpx;
  border-bottom-right-radius: 30rpx;
}

.tags-popup-foot {
  height: 120rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 24rpx 16rpx;
  .tags-popup-foot-btn {
    width: 47%;
    height: 80rpx;
    line-height: 80rpx;
    text-align: center;
    font-size: 32rpx;
  }
  .reset {
    color: #3278ff;
    background: #d2deff;
    border-top-left-radius: 40rpx;
    border-bottom-left-radius: 40rpx;
  }
  .confirm {
    background: #3278ff;
    color: #fff;
    border-top-right-radius: 40rpx;
    border-bottom-right-radius: 40rpx;
  }
}
.tags-popup-close {
  position: absolute;
  bottom: -100rpx;
  height: 80rpx;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20rpx;
  box-sizing: border-box;
  .popup-close {
    display: inline-block;
    padding: 10rpx;
    border-radius: 50rpx;
    background: rgba(255, 255, 255, 0.3);
  }
}
.case-overlay {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1;
  right: 0;
  bottom: 0;
  background-color: rgb(0, 0, 0);
  opacity: 0;
  transition: opacity 0.5s ease-out;
  inset: 0px;
}
</style>
