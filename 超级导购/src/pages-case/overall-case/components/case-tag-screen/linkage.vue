<template>
  <view>
    <view class="case-filter-content-group op-flex" :key="index" v-for="(item, index) in list">
      <view class="case-filter-content-title">{{ item.name }}</view>
      <view class="case-filter-content-tabs">
        <view class="case-filter-content-tabs-group op-clear">
          <view class="case-filter-content-tabs-item op-flex-xy-center" :class="{ active: isSelectAll(item) }" @click="handSelectAll(item)">
            <view class="case-filter-content-tabs-name">全部</view>
          </view>
          <template v-for="(item2, index2) in item.tags">
            <view
              class="case-filter-content-tabs-item op-flex-xy-center"
              :class="{ active: (selectedTag[item.code] || []).includes(item2.code) }"
              :key="index2"
              @click="handleFilter(item, item2)"
            >
              <view class="case-filter-content-tabs-name">{{ item2.name }}</view>
            </view>
          </template>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { btnCollector } from '@/utils/tools'
export default {
  props: {
    biType: {
      type: String,
      default: ''
    },
    list: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      selectedTag: {},
      selectedComposes: []
    }
  },
  watch: {
    list: {
      handler(n, o) {
        if (n && n.length) {
          n.forEach((item) => {
            this.selectedTag[item.code] = []
          })
          if (o && o.length) {
            this.selectedComposes = []
            this.updateComposes()
          }
        }
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    biCollectFn() {
      if (this.biType) {
        btnCollector(`sale-tool-${this.biType}-list-click`)
      }
    },
    setComposes(composes) {
      this.selectedComposes = composes
      const selectedTag = this.$deepClone(this.selectedTag)
      composes &&
        composes.length &&
        composes.forEach((item) => {
          selectedTag[item.typeCode].push(item.code)
        })
      this.$nextTick(() => {
        this.$set(this, 'selectedTag', selectedTag)
      })
    },
    isSelectAll(item) {
      return !(this.selectedTag[item.code] && this.selectedTag[item.code].length)
    },
    handSelectAll(tag) {
      this.selectedComposes = this.selectedComposes.reduce((prev, next) => {
        if (!this.selectedTag[tag.code].includes(next.code)) {
          prev.push(next)
        }
        return prev
      }, [])
      const selectedTag = this.$deepClone(this.selectedTag)
      selectedTag[tag.code] = []
      this.$nextTick(() => {
        this.$set(this, 'selectedTag', selectedTag)
      })
      this.updateComposes()
    },
    handleFilter(top, tag) {
      const typeCode = top.code
      const code = tag.code
      tag.typeCode = top.code
      !this.selectedTag[typeCode] && (this.selectedTag[typeCode] = [])
      const indexOf = this.selectedTag[typeCode].indexOf(code)
      const selectedTag = this.$deepClone(this.selectedTag)
      this.$nextTick(() => {
        if (indexOf === -1) {
          selectedTag[typeCode].push(code)
          this.selectedComposes.push({
            code: code,
            name: tag.name,
            typeCode: top.code,
            typeName: top.name
          })
          this.$set(this, 'selectedTag', selectedTag)
          this.updateComposes()
        } else {
          let deleteIndex = 0
          this.selectedComposes.forEach((item, index) => {
            if (item.typeCode === top.code && item.code === tag.code) {
              deleteIndex = index
            }
          })
          this.handleComposeDelete(deleteIndex, tag)
        }
      })
    },
    handleComposeDelete(index = -1, item) {
      this.selectedComposes.splice(index, 1)
      const indexOf = this.selectedTag[item.typeCode].indexOf(item.code)
      if (indexOf > -1) {
        const selectedTag = this.$deepClone(this.selectedTag)
        selectedTag[item.typeCode].splice(indexOf, 1)
        this.$nextTick(() => {
          this.$set(this, 'selectedTag', selectedTag)
        })
      }
      this.updateComposes()
    },
    updateComposes() {
      this.biCollectFn()
      this.$emit('update', this.selectedComposes)
    }
  }
}
</script>

<style lang="scss" scoped>
.case-filter-content {
  box-sizing: content-box;
  background-color: #ffffff;
  position: relative;
  z-index: 199;
  overflow: hidden;
  box-sizing: border-box;
  &.active {
    overflow-y: scroll;
  }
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
</style>
