<template>
  <view class="case-selected-box">
    <view class="case-filter-content" v-if="showTag">
      <view class="case-filter-content-group op-flex">
        <view class="case-filter-content-title">分类</view>
        <view class="case-filter-content-tabs">
          <view class="case-filter-content-tabs-group op-clear">
            <scroll-view scroll-x="true" class="case-selected">
              <view v-for="(item, index) in oneLevelList" :key="index" class="case-selected-tag">
                <view
                  class="case-selected-tag-item op-flex-xy-center"
                  :class="{ active: item.id === oneLevelSelect.id }"
                  @click="oneLevelCheck(item)"
                >
                  <view class="case-selected-tag-name">{{ item.name }}</view>
                </view>
              </view>
            </scroll-view>
          </view>
        </view>
      </view>
      <view class="case-filter-content-group op-flex">
        <view class="case-filter-content-title">内容</view>
        <view class="case-filter-content-tabs">
          <view class="case-filter-content-tabs-group op-clear">
            <scroll-view scroll-x="true" class="case-selected">
              <view class="case-selected-tag">
                <view
                  class="case-selected-tag-item op-flex-xy-center"
                  :class="{ active: twoLevelSelect === '' }"
                  @click="twoLevelCheck('')"
                >
                  <view class="case-selected-tag-name">全部</view>
                </view>
              </view>
              <view v-for="(item, index) in twoLevelList" :key="index" class="case-selected-tag">
                <view
                  class="case-selected-tag-item op-flex-xy-center"
                  :class="{ active: item.id === twoLevelSelect.id }"
                  @click="twoLevelCheck(item)"
                >
                  <view class="case-selected-tag-name">{{ item.name }}</view>
                </view>
              </view>
            </scroll-view>
          </view>
        </view>
      </view>
      <view class="case-filter-content-group op-flex">
        <view class="case-filter-content-title">类型</view>
        <view class="case-filter-content-tabs">
          <view class="case-filter-content-tabs-group op-clear">
            <scroll-view scroll-x="true" class="case-selected">
              <view v-for="(item, index) in threeLevelList" :key="index" class="case-selected-tag">
                <view
                  class="case-selected-tag-item op-flex-xy-center"
                  :class="{ active: threeLevelSelect === item.value }"
                  @click="threeLevelCheck(item)"
                >
                  <view class="case-selected-tag-name">{{ item.name }}</view>
                </view>
              </view>
            </scroll-view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapActions } from 'vuex'
import { queryToObject } from '@/utils/tools'
export default {
  data() {
    return {
      categoryTreeList: [],
      oneLevelSelect: '',
      oneLevelList: [{ name: '全部', value: '' }],
      twoLevelSelect: '',
      twoLevelList: [],
      threeLevelSelect: '',
      threeLevelList: [
        { name: '全部', value: '' },
        { name: '图片', value: 'pic' },
        { name: '视频', value: 'video' }
      ],
      params: {
        categoryId: '1',
        tags: []
      },
      showTag: false
    }
  },
  computed: {
    categoryId() {
      // twoLevelSelectd优先级高于oneLevelSelect
      let param = null
      if (this.oneLevelSelect) {
        param = queryToObject(this.oneLevelSelect?.param || '')
      }
      if (this.twoLevelSelect) {
        param = queryToObject(this.twoLevelSelect?.param || '')
      }
      return param?.id || ''
    }
  },
  methods: {
    ...mapActions(['getListMenuByAccount']),
    async getPermission() {
      const menuDataList = await this.getListMenuByAccount({
        menuPermission: 'sale-tool-frontend/material',
        treeFlag: true,
        filterRangeFlag: true
      })

      if (!menuDataList || !menuDataList.length) {
        return []
      }
      const children = menuDataList[0]?.children || []
      children.unshift({ name: '全部', value: '', param: 'id=', children: [] })
      this.oneLevelList = children
      if (this.oneLevelList.length) {
        this.oneLevelSelect = this.oneLevelList[0]
      }
      this.twoLevelList = this.oneLevelList[0]['children']
    },
    async initData() {
      await this.getPermission()
      this.getData()
    },
    getData() {
      this.params.categoryId = this.categoryId
      this.$emit('loadData', this.params)
    },
    oneLevelCheck(item) {
      this.oneLevelSelect = item
      this.twoLevelList = item.children
      this.twoLevelSelect = ''
      this.getData()
    },
    twoLevelCheck(item) {
      this.twoLevelSelect = item
      this.getData()
    },
    threeLevelCheck(item) {
      if (!item.value) {
        this.threeLevelSelect = ''
        this.params.tags = []
      } else {
        this.threeLevelSelect = item.value
        this.params.tags = [{ typeCode: 'media', code: item.value }]
      }
      this.getData()
    }
  }
}
</script>

<style lang="scss" scoped>
.case-filter-content {
  height: 240rpx;
  box-sizing: content-box;
  background-color: #ffffff;
  position: relative;
  z-index: 199;
  overflow: hidden;
  box-sizing: border-box;
  &-group {
    display: flex;
    align-items: center;
  }
  &-title {
    padding-left: 42rpx;
    width: 140rpx;
    height: 80rpx;
    line-height: 80rpx;
    font-size: 24rpx;
    font-weight: 500;
    color: #333;
    box-sizing: border-box;
  }
  &-tabs {
    width: calc(100% - 160rpx);
    &-group {
      width: 100%;
    }
    &-item {
      float: left;
      font-size: 24rpx;
      font-weight: 400;
      height: 45rpx;
      width: calc(33.33% - 24rpx);
      background-color: #f1f3f5;
      color: #606266;
      border-radius: 40rpx;
      margin-right: 12rpx;
      margin-bottom: 12rpx;
      padding: 0 6rpx;
      &:nth-child(3n) {
        margin-right: 0;
      }
      &.active {
        background: #3278ff;
        color: #fff;
        border-radius: 29rpx;
      }
    }
    &-name {
      width: 100%;
      text-align: center;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    /deep/ .u-tab-item {
      z-index: 10;
    }
  }
}
.case-selected {
  flex: 1;
  display: flex;
  align-items: center;
  white-space: nowrap;
  .case-selected-tag {
    margin-right: 10rpx;
    display: inline-block;
    .case-selected-tag-item {
      float: left;
      font-size: 24rpx;
      font-weight: 400;
      border-radius: 40rpx;
      padding: 12rpx 24rpx;
      &:nth-child(3n) {
        margin-right: 0;
      }
      &.active {
        background: #3278ff;
        color: #fff;
        border-radius: 29rpx;
      }
    }
    .case-selected-tag-name {
      width: 100%;
      text-align: center;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}
</style>
