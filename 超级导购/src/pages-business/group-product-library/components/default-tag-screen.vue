<template>
  <view class="sale-tool-case-filter shape-radius op-bg-fff">
    <!--标签主模块-->
    <view class="case-filter-content conditions-panel">
      <!-- 产品 工艺 -->
      <view :key="index" v-for="(item, index) in defaultTags">
        <view v-if="item.show && item.tags.length" class="condition op-flex op-flex-xy-center">
          <view class="label">{{ item.name }}</view>
          <view class="scroll-view">
            <scroll-view style="width: 100%" :scroll-x="true">
              <view class="list op-flex">
                <view
                  v-for="(child, childIndex) in item.tags"
                  :class="[item.name === '状态' ? 'item-state' : 'item-default', 'item', child.checked ? 'active' : '']"
                  :key="childIndex"
                  @click="handleTags(child, item.name)"
                >
                  {{ child.name }}
                </view>
              </view>
            </scroll-view>
          </view>
        </view>
      </view>
      <!-- 底部控制模块 -->
      <view class="case-filter-foot shape-radius">
        <view class="case-filter-foot-content op-flex op-flex-xy-center">
          <view @click="handleMore">
            <u-icon
              class="case-filter-foot-icon"
              :label="isShowMore ? `收起筛选` : `更多筛选`"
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
    </view>
  </view>
</template>

<script>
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
    // 筛选类型 product 产品  technology 工艺 materials材料
    type: {
      type: String,
      default: 'technology'
    },
    // 大家居品类
    categoryList: {
      type: Array,
      default: () => []
    },
    uCCodes: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      // 是否展示更多
      isShowMore: true,

      defaultTags: [
        {
          name: '一级',
          code: 'firstLevelCategoryName',
          show: true,
          tags: []
        },
        {
          name: '二级',
          code: 'secondLevelCategoryName',
          show: true,
          tags: []
        },
        {
          name: '品类', // 大家居品类就是渠道
          code: 'channelUCCodes',
          show: true,
          tags: []
        },
        {
          name: '状态',
          code: 'productStatuses',
          show: true,
          tags: [
            { code: '新品', name: '新品', checked: true },
            { code: '在售', name: '在售', checked: true },
            { code: '淘汰', name: '淘汰', checked: false }
          ]
        }
      ]
    }
  },
  computed: {},
  watch: {},
  mounted() {
    if (this.type !== 'product') {
      this.initData()
    }
    if (this.categoryList.length) {
      this.defaultTags[2].tags = this.categoryList
    }
  },
  methods: {
    // 查看更多搜索
    handleMore() {
      this.isShowMore = !this.isShowMore
      this.defaultTags.forEach((item) => {
        item.show = this.isShowMore
      })
      this.$emit('moreChange')
    },
    resetFirstLevelStatus(index) {
      const tags = this.defaultTags[index].tags
      tags.forEach((tag) => {
        tag.checked = false
      })
    },
    async handleTags(item, name = '一级', initFirst = false) {
      if (this.loading === 'loading') {
        return
      }
      if (name === '一级') {
        if (item.checked) {
          return
        }
        await this.resetFirstLevelStatus(0)
        item.checked = true
        await this.getCategoryProducts(item.code)
      } else {
        item.checked = !item.checked
      }

      // 状态
      let productStatuses = this.defaultTags[3].tags.filter((item) => item.checked).map((item) => item.code)
      // 如果没有选中状态，则默认查所有
      if (!productStatuses.length) {
        productStatuses = this.defaultTags[3].tags.map((item) => item.code)
      }
      if (productStatuses.includes('在售')) {
        productStatuses.push('拟淘汰')
      }

      // 品类 大家居才有
      let channelUCCodes = this.defaultTags[2].tags.filter((item) => item.checked).map((item) => item.code)
      if (!channelUCCodes.length && this.defaultTags[2].tags.length) {
        channelUCCodes = this.defaultTags[2].tags.map((item) => item.code)
      }

      // 一级分类
      const firstLevelCategoryName = this.defaultTags[0].tags
        .filter((item) => item.checked)
        .map((item) => item.code)
        .join(',')

      // 二级分类
      let frontendCategoryList = []
      // 判断是否选中二级数据
      const secondLevelTags = this.defaultTags[1].tags.filter((item) => item.checked)
      if (secondLevelTags.length) {
        frontendCategoryList = secondLevelTags
      } else if (!this.defaultTags[1].tags.length) {
        // 二级没数据 默认取一级数据
        frontendCategoryList = this.defaultTags[0].tags.filter((item) => item.checked)
      } else {
        // 默认选中一级下面所有二级数据
        frontendCategoryList = this.defaultTags[1].tags
      }
      const reqParams = {
        // 一级
        firstLevelCategoryName,
        // 二级
        frontendCategoryList: frontendCategoryList,
        // 状态
        productStatuses: productStatuses.filter((item) => item !== '新品'),
        // 是否新增
        isNewProduct: productStatuses.includes('新品')
      }
      // 品类
      channelUCCodes.length && (reqParams.uCCodes = channelUCCodes)
      this.$emit('confirm', reqParams)
    },
    async initData() {
      this.getCategoryProducts('', true)
    },
    async getCategoryProducts(parentCategoryCode = '', initFirst = false) {
      const params = {
        levels: parentCategoryCode ? 1 : 0,
        groupTypes: this.type === 'technology' ? '工艺' : '材料',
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
        this.defaultTags[1].tags = tags
      } else {
        this.defaultTags[0].tags = tags
        if (initFirst) {
          this.defaultTags[0].tags.length && (await this.handleTags(this.defaultTags[0].tags[0], '一级'), initFirst)
        }
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.sale-tool-case-filter {
  .case-filter-content {
    overflow: hidden;
  }
  .case-filter-foot {
    &-content {
      padding: 16rpx 24rpx 24rpx 24rpx;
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
    font-weight: 600;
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
    margin-right: 16rpx;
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
</style>
