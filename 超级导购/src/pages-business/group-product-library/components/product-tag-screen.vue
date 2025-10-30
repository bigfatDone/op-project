<template>
  <view class="sale-tool-case-filter" :style="isShowMore ? transtionStyle : ''">
    <view class="case-overlay" :style="{ opacity: overlayOpacity, top: navBoxHeight }" v-if="isShowMore"></view>
    <!-- 筛选类型模块 -->
    <view class="case-filter-position op-bg-fff shape-radius">
      <!--标签主模块-->
      <view class="case-filter-content conditions-panel" :style="{ height: caseHeight }" :class="{ active: isShowMore }">
        <view :key="index" v-for="(item, index) in productTags">
          <view class="condition op-flex op-flex-xy-center op-flex" v-if="item.tags.length">
            <view class="label">{{ item.name }}</view>
            <view class="scroll-view">
              <scroll-view style="width: 100%" :scroll-x="true">
                <view class="list op-flex">
                  <view
                    v-for="(child, childIndex) in item.tags"
                    :key="childIndex"
                    :class="[item.name === '状态' ? 'item-state' : 'item-default', 'item', child.checked ? 'active' : '']"
                    @click="handleTags(child, item.name)"
                  >
                    {{ child.name }}
                  </view>
                </view>
              </scroll-view>
            </view>
          </view>
        </view>
      </view>

      <view class="tags-popup-foot" v-if="isShowMore">
        <view class="tags-popup-foot-btn reset" @click="handleReset()">重置</view>
        <view class="tags-popup-foot-btn confirm" @click="handleConfirm()">确定</view>
      </view>
      <!-- 底部控制模块 -->
      <view class="case-filter-foot" v-else>
        <view class="case-filter-foot-content op-flex op-flex-xy-center" id="caseFilterMore">
          <view @click="handleMore">
            <u-icon
              class="case-filter-foot-icon"
              :label="`更多筛选`"
              labelPos="left"
              labelSize="24rpx"
              labelColor="#999999"
              name="arrow-down"
              color="#999999"
              size="12"
            ></u-icon>
          </view>
        </view>
      </view>

      <view class="tags-popup-close" @click="handleCloseMore" v-if="isShowMore">
        <view class="popup-close">
          <u-icon name="close" size="22" color="#fff"></u-icon>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { objectToStyle } from '@/utils/tools'
import env from '@/utils/env'

import { stringify } from 'qs'

import { uniRequestPromise } from '@/utils/uniapi'
export default {
  components: {},
  props: {
    // 加载loading
    loading: {
      type: String,
      default: ''
    },
    // 大家居品类
    categoryList: {
      type: Array,
      default: () => []
    },
    navBoxHeight: {
      type: String,
      default: '128rpx'
    },
    uCCodes: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      // 是否展示更多
      isShowMore: false,
      overlayOpacity: 0,

      // 材料
      productTags: [
        {
          name: '年份',
          code: 'year',
          tags: [
            {
              name: '全部',
              code: 'all',
              checked: true
            },
            {
              name: '2025年',
              code: '2025',
              checked: false
            },
            {
              name: '2024年',
              code: '2024',
              checked: false
            },
            {
              name: '2023年',
              code: '2023',
              checked: false
            },
            {
              name: '2022年',
              code: '2022',
              checked: false
            },
            {
              name: '2021年',
              code: '2021',
              checked: false
            }
          ]
        },
        {
          name: '风格',
          code: 'styles',
          tags: []
        },
        {
          name: '空间',
          code: 'firstLevelCategoryName',
          tags: []
        },
        {
          name: '柜类',
          code: 'secondLevelCategoryName',
          tags: []
        },
        {
          name: '品类',
          code: 'channelUCCodes',
          tags: []
        },
        {
          name: '主题',
          code: 'theme',
          tags: [
            { code: '', name: '全部', checked: true },
            { code: '生活π', name: '生活π', checked: false },
            { code: '无', name: '无', checked: false }
          ]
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
    caseHeight() {
      return this.isShowMore || !this.productTags.length ? 'auto' : '160rpx'
    },
    transtionStyle() {
      return objectToStyle({
        position: 'fixed',
        top: this.navBoxHeight,
        left: 0,
        zIndex: 1,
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
  mounted() {
    this.initData()
    if (this.categoryList.length) {
      this.productTags[4].tags = this.categoryList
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
      this.productTags.forEach((item) => {
        if (item.name === '年份' || item.name === '风格' || item.name === '空间') {
          item.tags.forEach((tag) => {
            if (tag.code === 'all') {
              tag.checked = true
            } else {
              tag.checked = false
            }
          })
        } else if (item.name === '柜类') {
          item.tags = []
        } else if (item.tags && item.tags.length) {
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
      this.isShowMore = false
      const reqParams = this.getReqParams()
      this.$emit('confirm', reqParams)
    },
    resetLevelStatus(index) {
      const tags = this.productTags[index].tags
      tags.forEach((tag) => {
        tag.checked = false
      })
    },
    async handleTags(item, name = '') {
      if (this.loading === 'loading') {
        return
      }
      const _index = this.productTags.findIndex((item) => item.name === name)
      // 年份单选
      if (name === '年份') {
        if (item.checked) {
          return
        }
        this.resetLevelStatus(0)
        item.checked = !item.checked
      } else if (name === '风格') {
        if (item.checked) {
          return
        }
        this.resetLevelStatus(1)
        item.checked = !item.checked
      } else if (name === '空间') {
        if (item.checked) {
          return
        }
        this.resetLevelStatus(2)
        item.checked = !item.checked
        // 全部没有二级
        item.code === 'all' && (this.productTags[3].tags = [])
        item.code !== 'all' && (await this.getCategoryProducts(item.code))
      } else if (name === '主题') {
        if (item.checked) {
          return
        }
        this.resetLevelStatus(_index)
        item.checked = !item.checked
      } else {
        item.checked = !item.checked
      }
      if (!this.isShowMore) {
        const reqParams = this.getReqParams()
        this.$emit('confirm', reqParams)
      }
    },
    // 获取请求参数
    getReqParams() {
      // 状态
      let productStatuses = this.productTags[6].tags.filter((item) => item.checked).map((item) => item.code)

      // 如果没有选中状态，则默认查所有
      if (!productStatuses.length) {
        productStatuses = this.productTags[6].tags.map((item) => item.code)
      }

      if (productStatuses.includes('在售')) {
        productStatuses.push('拟淘汰')
      }

      // 品类 大家居才有
      let channelUCCodes = this.productTags[4].tags.filter((item) => item.checked).map((item) => item.code)
      if (!channelUCCodes.length && this.productTags[4].tags.length) {
        channelUCCodes = this.productTags[4].tags.map((item) => item.code)
      }

      // 柜类分类
      let frontendCategoryList = []
      // 判断空间是否选中了全部
      const firstLevelTags = this.productTags[2].tags.find((item) => item.checked)?.code
      if (firstLevelTags === 'all') {
        frontendCategoryList = []
      } else {
        // 判断是否选中柜类数据
        const secondLevelTags = this.productTags[3].tags.filter((item) => item.checked)
        if (secondLevelTags.length) {
          frontendCategoryList = secondLevelTags
        } else if (!this.productTags[3].tags.length) {
          // 柜类没数据 默认取一级数据
          frontendCategoryList = this.productTags[2].tags.filter((item) => item.checked)
        } else {
          // 默认选中一级下面所有柜类数据
          frontendCategoryList = this.productTags[3].tags
        }
      }

      // 主题
      const theme = this.productTags[5].tags.find((item) => item.checked)?.code || ''

      const reqParams = {
        // 主题
        topics: theme,
        // 柜类
        frontendCategoryCodes: frontendCategoryList.map((item) => item.code),
        // 状态
        productStatuses: productStatuses.filter((item) => item !== '新品'),
        // 是否新增
        isNewProduct: productStatuses.includes('新品')
      }
      // 风格
      const style = this.productTags[1].tags.find((item) => item.checked)?.code
      style !== 'all' && (reqParams.style = style)
      // 判断选中年份
      const year = this.productTags[0].tags.find((item) => item.checked)?.code
      if (year !== 'all') {
        reqParams.yearStart = year
        reqParams.yearEnd = year
      }
      // 品类
      channelUCCodes.length && (reqParams.uCCodes = channelUCCodes)
      return reqParams
    },
    // 获取风格标签
    async getTextConfigs() {
      const { Data } = await this.$http('business/getTextConfigs', { group: '风格' })
      if (Data && Data.length) {
        const style = Data.map((item) => {
          return {
            name: item.Text,
            code: item.Text,
            checked: false
          }
        })
        // 风格加全部按钮
        style.unshift({
          name: '全部',
          code: 'all',
          checked: true
        })
        this.productTags[1].tags = style
      }
    },
    async initData() {
      this.getCategoryProducts('')
      this.getTextConfigs()
    },
    async getCategoryProducts(parentCategoryCode = '') {
      const params = {
        levels: parentCategoryCode ? 1 : 0,
        groupTypes: '产品',
        uCCodes: this.uCCodes.split(','),
        pageIndex: 1,
        pageSize: 999
      }
      parentCategoryCode && (params.parentCategoryCodes = parentCategoryCode)
      const { Data, Succeed } = await uniRequestPromise({
        url: `${env.plmGateway}/FrontendCategories/SearchFrontendCategories?${stringify(params, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      if (!Succeed) {
        return
      }
      const tags = (Data || [])
        .sort((a, b) => {
          return a.DisplayOrder - b.DisplayOrder
        })
        .map((item) => {
          return {
            name: item.CategoryName,
            code: item.CategoryCode,
            checked: false
          }
        })
      tags.sort()
      if (parentCategoryCode) {
        this.productTags[3].tags = tags
      } else {
        // 空间加全部按钮
        tags.unshift({
          name: '全部',
          code: 'all',
          checked: true
        })
        this.productTags[2].tags = tags
      }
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
  .case-filter-foot {
    padding: 0 24rpx;
    &-content {
      padding: 0 24rpx;
      height: 66rpx;
      line-height: 66rpx;
      font-size: 24rpx;
    }
    &-icon {
      margin-left: 10rpx;
      color: #cecece !important;
      height: 66rpx;
      line-height: 66rpx;
    }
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
