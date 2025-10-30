<template>
  <view class="sale-tool-case-filter">
    <view class="case-filter-position">
      <view class="case-filter-content conditions-panel" :style="{ height: 'auto' }" id="case-filter-content">
        <template v-for="(item, index) in tagList">
          <view class="condition op-flex-xy-center" :key="index" v-if="item.children && item.children.length">
            <view class="label">{{ item.name }}</view>
            <view class="scroll-view">
              <scroll-view style="width: 100%" :scroll-x="true">
                <view class="list op-flex">
                  <view
                    v-for="(cItem, cIndex) in item.children"
                    :key="cIndex"
                    class="item"
                    :class="{ active: item.select.includes(cItem.code) }"
                    @click="handSelectTag(index, cItem.code)"
                  >
                    {{ cItem.name }}
                  </view>
                </view>
              </scroll-view>
            </view>
          </view>
        </template>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      tagList: []
    }
  },
  methods: {
    init(tagList) {
      // ps: 2023-9-7 风格标签因为业务还没有打标签，所以临时隐藏
      this.tagList = this.$deepClone(tagList)
    },
    handSelectTag(index, code) {
      // const selects = this.tagList[index]?.select || []
      // const codeIndex = selects.indexOf(code)
      // if (codeIndex > -1) {
      //   this.tagList[index].select.splice(codeIndex, 1)
      // } else {
      //   this.tagList[index].select.push(code)
      // }
      const selects = this.tagList[index]?.select || []
      const codeIndex = selects.indexOf(code)
      if (codeIndex > -1) {
        return
        // this.tagList[index].select = []
      } else {
        this.tagList[index].select = [code]
      }
      this.$emit('confirm', this.tagList)
    },
    // 查看更多搜索
    async handleMore() {
      this.$nextTick(() => {
        if (this.$refs.linkageTagRef) {
          this.$refs.linkageTagRef.setComposes(this.linkageComposes)
          this.$refs.linkageTagRef.initCollapse()
        }
        this.$refs.collapse.init()
      })
    },
    // 确认搜索
    async handleConfirm() {
      await this.asyncdDelay(100)
      await this.confirmData()
    },
    async confirmData() {
      this.$emit('confirm', {})
    }
  }
}
</script>
<style lang="scss">
.conditions-panel {
  .condition {
    height: 80rpx;
    padding: 0 24rpx;
  }
  .label {
    /* width: 120rpx; */
    text-align: center;
    font-size: 26rpx;
    font-weight: 500;
    color: #333;
    letter-spacing: 1rpx;
    margin-right: 12rpx;
  }
  .scroll-view {
    width: calc(100% - 130rpx);
  }
  .list {
    padding: 0 12rpx;
  }
  .item {
    padding: 0 24rpx;
    margin-right: 6rpx;
    text-align: center;
    height: 58rpx;
    line-height: 58rpx;
    font-size: 24rpx;
    font-weight: 400;
    color: #333;
    white-space: nowrap;
    &.active {
      height: 58rpx;
      background: #3278ff;
      color: #fff;
      border-radius: 29rpx;
    }
  }
}
.sale-tool-case-filter {
  box-sizing: border-box;
  background-color: #fff;
  .case-filter-position {
    position: relative;
    overflow: hidden;
    background-color: #fff;
    z-index: 2;
  }
  .case-filter-content {
    box-sizing: content-box;
    background-color: #ffffff;
    position: relative;
    z-index: 199;
    overflow: hidden;
    box-sizing: border-box;
    &-group {
      display: flex;
      align-items: center;
      margin-top: 12rpx;
    }
    &-title {
      padding-left: 42rpx;
      width: 140rpx;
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
          background-color: #e9f1fc;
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
}
</style>
