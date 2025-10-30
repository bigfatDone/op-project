<template>
  <view class="sale-tool-case-filter" :style="isShowMore ? transtionStyle : ''">
    <view class="case-overlay" :style="{ opacity: overlayOpacity, top: navBoxHeight }" v-if="isShowMore"></view>
    <!-- 筛选类型模块 -->
    <view class="case-filter-position op-bg-fff shape-radius">
      <!--标签主模块-->
      <view class="case-filter-content conditions-panel" :style="{ height: caseHeight }" :class="{ active: isShowMore }">
        <view :key="index" v-for="(item, index) in gTags">
          <view class="condition op-flex op-flex-xy-center op-flex" v-if="item.tags.length">
            <view class="label">{{ item.name }}</view>
            <view class="scroll-view">
              <scroll-view style="width: 100%" :scroll-x="true">
                <view class="list op-flex">
                  <view
                    v-for="(child, childIndex) in item.tags"
                    :key="childIndex"
                    :class="['item-default', 'item', selectParams[item.code] === child.code ? 'active' : '']"
                    @click="handleTags(child, item.code, childIndex)"
                  >
                    {{
                      item.code === 'date' && child.code === 'more' && moreDate.length
                        ? `${formatDate(moreDate[0], 'yyyy/MM/dd')}-${formatDate(moreDate[moreDate.length - 1], 'yyyy/MM/dd')}`
                        : child.name
                    }}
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
    <u-calendar
      :show="showCalendar"
      mode="range"
      @confirm="confirmCalendar"
      :monthNum="20"
      :minDate="minDate"
      :maxDate="maxDate"
      :allowSameDay="true"
      :closeOnClickOverlay="true"
      @close="showCalendar = false"
    ></u-calendar>
  </view>
</template>

<script>
import { objectToStyle, formatDate } from '@/utils/tools'
import env from '@/utils/env'

import { stringify } from 'qs'

import { uniRequestPromise } from '@/utils/uniapi'

const ALL_OBJ = {
  name: '全部',
  code: 'all'
}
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
    },
    status: {
      type: String,
      default: 'all'
    },
    type: {
      type: String,
      default: 'all'
    }
  },
  data() {
    return {
      // 是否展示更多
      isShowMore: false,
      overlayOpacity: 0,
      lv1Checked: 0,
      lv2Checked: 0,
      lv3Checked: 0,
      dataList: [],
      gTags: [
        {
          name: '目录',
          code: 'type',
          tags: [
            {
              name: '全部',
              code: 'all'
            },
            {
              name: '材料类',
              code: 'materials'
            },
            {
              name: '工艺类',
              code: 'technology'
            },
            {
              name: '产品类',
              code: 'product'
            },
            {
              name: '成品类',
              code: 'finished'
            },
            {
              name: '套系类',
              code: 'set'
            }
          ]
        },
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
          name: '年份',
          code: 'year',
          tags: [
            {
              name: '全部',
              code: 'all'
            },
            {
              name: '2025年',
              code: '2025'
            },
            {
              name: '2024年',
              code: '2024'
            },
            {
              name: '2023年',
              code: '2023'
            },
            {
              name: '2022年',
              code: '2022'
            },
            {
              name: '2021年',
              code: '2021'
            }
          ]
        },
        {
          name: '日期',
          code: 'date',
          tags: [
            { code: 'all', name: '全部' },
            { code: 'currentDay', name: '当天' },
            { code: 'threeDays', name: '近三天' },
            { code: 'more', name: '更多>' }
          ]
        },
        {
          name: '一级',
          code: 'levelOne',
          tags: []
        },
        {
          name: '二级',
          code: 'levelTwo',
          tags: []
        },
        {
          name: '状态',
          code: 'status',
          tags: [
            { code: 'all', name: '全部' },
            { code: 'unread', name: '未读' },
            { code: 'readed', name: '已读' }
          ]
        }
      ],
      selectParams: {
        type: 'all',
        brand: 'all',
        category: 'all',
        uCCodes: 'all',
        year: 'all',
        date: 'all',
        levelOne: 'all',
        levelTwo: 'all',
        status: 'all'
      },
      showCalendar: false,
      moreDate: []
    }
  },
  computed: {
    minDate() {
      const now = new Date()
      return this.formatDate(new Date(now.getFullYear(), now.getMonth() - 12, now.getDate()), 'yyyy-MM-dd')
    },
    maxDate() {
      const now = new Date()
      return this.formatDate(now, 'yyyy-MM-dd')
    },
    caseHeight() {
      return this.isShowMore || !this.gTags.length ? 'auto' : '160rpx'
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
  async mounted() {
    this.selectParams.type = this.type
    this.selectParams.status = this.status
    await this.initData()
  },
  methods: {
    formatDate,
    confirmCalendar(e) {
      this.showCalendar = false
      this.moreDate = e
    },
    async initData() {
      this.initBCP()
      this.getCategory()
    },
    async initBCP() {
      this.dataList = await this.$storage.getItem('groupProductList')

      // 获取所有品牌
      this.gTags[1].tags = this.dataList.map((item) => {
        return {
          name: item.name,
          code: item.code
        }
      })
      this.gTags[1].tags.unshift(ALL_OBJ)

      const channel_PLM_select = await this.$storage.getItem('channel_PLM_select')
      if (channel_PLM_select) {
        if (channel_PLM_select.brandName) {
          const index = this.gTags[1].tags.findIndex((item) => item.name === channel_PLM_select.brandName)
          if (index !== -1) {
            this.handleTags(this.gTags[1].tags[index], 'brand', index, true)
          }
        }
        if (channel_PLM_select.categoryName) {
          const index = this.gTags[2].tags.findIndex((item) => item.name === channel_PLM_select.categoryName)
          if (index !== -1) {
            this.handleTags(this.gTags[2].tags[index], 'category', index, true)
          }
        }
        if (channel_PLM_select.channelName) {
          const index = this.gTags[3].tags.findIndex((item) => item.name === channel_PLM_select.channelName)
          if (index !== -1) {
            this.handleTags(this.gTags[3].tags[index], 'uCCodes', index, true)
          }
        }
      }
      this.handleConfirm()
    },
    findTags(code) {
      return this.gTags.find((item) => item.code === code)
    },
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
      this.selectParams = {
        type: 'all',
        brand: 'all',
        category: 'all',
        uCCodes: 'all',
        year: 'all',
        date: 'all',
        levelOne: 'all',
        levelTwo: 'all',
        status: 'all'
      }
    },
    // 确认搜索
    async handleConfirm() {
      const reqParams = this.getReqParams()
      this.$emit('confirm', reqParams)

      this.isShowMore = false
    },
    async handleTags(item, code = '', level, init = false) {
      if (this.loading === 'loading') {
        return
      }
      if (code === 'brand') {
        this.lv1Checked = level
        this.lv2Checked = 0
        this.selectParams.category = 'all'
        this.selectParams.uCCodes = 'all'
        if (level !== 0) {
          this.gTags[2].tags = this.dataList[this.lv1Checked - 1].childList.map((item) => {
            return {
              code: item.code + item.name, // 避免没code
              name: item.name
            }
          })
          this.gTags[2].tags.unshift(ALL_OBJ)
          this.gTags[3].tags = []
        } else {
          this.gTags[2].tags = []
          this.gTags[3].tags = []
        }
      } else if (code === 'category') {
        this.lv2Checked = level
        this.selectParams.uCCodes = 'all'
        if (level !== 0) {
          this.gTags[3].tags = this.dataList[this.lv1Checked - 1].childList[this.lv2Checked - 1].childList.map((item) => {
            return {
              code: item.code + item.name, // 避免没code
              name: item.name,
              productChannelList: item.productChannelList
            }
          })
          this.gTags[3].tags.unshift(ALL_OBJ)
        } else {
          this.gTags[3].tags = []
        }
      } else if (code === 'levelOne') {
        this.lv3Checked = level
        this.selectParams.levelTwo = 'all'
        if (level !== 0) {
          this.getCategory(item.code)
        } else {
          this.gTags[7].tags = []
        }
      } else if (code === 'date' && item.code === 'more') {
        this.showCalendar = true
      }
      this.selectParams[code] = item.code
      if (!this.isShowMore && !init) {
        this.handleConfirm()
      }
    },
    getUCCodes() {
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
        // 三级选中
        const selectItem = this.gTags[3].tags.find((item) => item.code === this.selectParams.uCCodes)
        let selectList = []
        if (selectItem.code === 'all') {
          selectList = this.gTags[3].tags.filter((item) => item.code !== 'all')
        } else {
          selectList = [selectItem]
        }
        selectList.forEach((item) => {
          channelCodes = channelCodes.concat(item.productChannelList.map((item1) => item1.productChannelCode))
        })
      }
      return Array.from(new Set(channelCodes))
    },
    // 获取请求参数
    getReqParams() {
      const params = {
        // 渠道编码
        UCCodes: this.getUCCodes()
      }
      // 已读状态
      if (this.selectParams.status !== 'all') {
        params.Read = this.selectParams.status === 'unread' ? false : true
      }
      // 获取目录类别
      if (this.selectParams.type !== 'all') {
        const typeMapParams = {
          finished: '产品',
          product: '产品',
          set: '产品',
          technology: '工艺',
          materials: '材料'
        }
        params.CategoryGroupTypes = typeMapParams[this.selectParams.type]
        if (this.selectParams.type === 'product') {
          params.isSet = false
          params.AssembledCabinet = false
        } else if (this.selectParams.type === 'set') {
          params.isSet = true
          params.AssembledCabinet = false
        } else if (this.selectParams.type === 'finished') {
          params.isSet = false
          params.AssembledCabinet = true
        }
      }
      // 文件类别
      if (this.selectParams.levelOne !== 'all') {
        if (this.selectParams.levelTwo === 'all') {
          params.FrontendCategoryCodes = this.selectParams.levelOne
        } else {
          params.FrontendCategoryCodes = this.selectParams.levelTwo
        }
      }
      // 获取年份
      if (this.selectParams.year !== 'all') {
        params.yearStart = this.selectParams.year
        params.yearEnd = this.selectParams.year
      }
      // 获取日期范围
      if (this.selectParams.date !== 'all') {
        if (this.selectParams.date === 'currentDay') {
          params.CreatedOnStart = this.maxDate
          params.CreatedOnEnd = this.maxDate
        } else if (this.selectParams.date === 'threeDays') {
          const now = new Date()
          now.setDate(now.getDate() - 3)
          params.CreatedOnStart = this.formatDate(now, 'yyyy-MM-dd')
          params.CreatedOnEnd = this.maxDate
        } else if (this.selectParams.date === 'more') {
          params.CreatedOnStart = this.moreDate[0]
          params.CreatedOnEnd = this.moreDate[this.moreDate.length - 1]
        }
      }
      return params
    },
    async getCategory(parentCategoryCode = '') {
      const params = {
        Level: parentCategoryCode ? 2 : 1,
        CategoryGroupType: '文件',
        pageIndex: 1,
        pageSize: 999
      }
      parentCategoryCode && (params.ParentCategoryCode = parentCategoryCode)
      const { Data, Succeed } = await uniRequestPromise({
        url: `${env.plmGateway}/Categories/SearchCategories?${stringify(params, { arrayFormat: 'repeat' })}`,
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
            code: item.CategoryCode
          }
        })
      tags.sort()
      tags.unshift(ALL_OBJ)
      if (parentCategoryCode) {
        this.gTags[7].tags = tags
      } else {
        this.gTags[6].tags = tags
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
