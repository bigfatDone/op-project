<script>
import env from '@/utils/env'
export default {
  props: {
    item: {
      type: Object,
      default: () => ({})
    },
    craftMaterialList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      technologyList: [],
      activeIndex: 0
    }
  },
  mounted() {
    this.activeSpace(this.activeIndex)
  },
  methods: {
    activeSpace(index) {
      this.activeIndex = index
      this.technologyList = this.item?.spaceList[index]['technologyList'].filter((item) => {
        return item?.value.length
      })

      const technologyList = []
      this.technologyList.forEach((nextItem) => {
        const value = nextItem?.value
        const valueList = []
        value.forEach((valueItem, valueIndex) => {
          this.craftMaterialList.forEach((mItem) => {
            if (valueItem === mItem.code) {
              valueList.push(mItem)
            }
          })
        })
        technologyList.push({ name: nextItem.name, value: valueList })
      })
      this.technologyList = technologyList
    },
    async jumpToDetail(infoId) {
      if (!infoId) {
        return
      }
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${env.manualUrl}/pages/detail/index?articleId=${infoId}`),
          title: '销技手册'
        }
      })
    }
  }
}
</script>

<template>
  <view class="process-materials">
    <scroll-view scroll-x class="process-materials-tabs">
      <block v-for="(space, index) in item.spaceList" :key="index">
        <view v-if="space.spaceName" class="space-tag" :class="{ 'space-tag-active': index === activeIndex }" @click="activeSpace(index)">
          {{
            space.spaceCode && dict[`ROOT_MCS_case_space_${space.spaceCode}`]
              ? dict[`ROOT_MCS_case_space_${space.spaceCode}`]
              : space.spaceName
          }}
        </view>
      </block>
    </scroll-view>
    <view class="process-materials-cell-group">
      <view
        class="process-materials-cell"
        v-for="(techolo, index) in technologyList"
        :key="index"
        :style="{ borderBottom: index + 1 === technologyList.length ? 'none' : '1rpx solid #e8e8e8' }"
      >
        <view>{{ techolo.name }}</view>
        <view>
          <view
            class="process-materials-cell-value"
            v-for="(value, tindex) in techolo.value"
            :key="tindex"
            @click="jumpToDetail(value.infoId)"
          >
            <view class="value">{{ value.title }}</view>
            <sl-icon class-prefix="my-icon" name="xiangyoujiantou1" size="24rpx" color="#999"></sl-icon>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.process-materials {
  box-sizing: border-box;
  width: calc(100vw - 60rpx);
  .process-materials-tabs {
    white-space: nowrap;
    .space-tag {
      display: inline-block;
      height: 64rpx;
      line-height: 64rpx;
      padding: 0 54rpx;
      border-radius: 40rpx;
      background: #f5f5f5;
      margin-right: 16rpx;
      color: #333;
      font-size: 28rpx;
      font-weight: 400;
    }
    .space-tag-active {
      background: #d1deff;
      color: #4378ff;
      font-weight: 500;
    }
  }
  .process-materials-cell-group {
    margin-top: 30rpx;
    padding: 0 24rpx;
    border: 1rpx solid #e8e8e8;
    border-radius: 16rpx;
    font-size: 28rpx;
    font-weight: 400;
    color: #666;
    .process-materials-cell {
      min-height: 95rpx;
      line-height: 95rpx;
      display: flex;
      justify-content: space-between;
      .process-materials-cell-value {
        color: #444;
        display: flex;
        align-items: center;
        .value {
          width: calc(100vw - 350rpx);
          text-align: right;
          margin-right: 12rpx;
          word-break: break-all;
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 1;
        }
      }
    }
  }
}
</style>
