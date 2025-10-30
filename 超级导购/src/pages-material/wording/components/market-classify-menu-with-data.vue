<template>
  <view class="market-classify-menu" v-if="loaded && (menuDataList.length || emptyText)" :style="customStyle">
    <div class="emptyText" v-if="menuDataList.length === 0">{{ emptyText }}</div>
    <div class="menu-line" v-else-if="menuDataList.length > 1">
      <div class="label">品牌</div>
      <div class="content">
        <scroll-view style="width: 100%" :scroll-x="true">
          <div class="op-flex">
            <view
              class="item"
              v-for="(item, index) in menuDataList"
              :key="index"
              :class="{ active: index === current }"
              @click="handleClick(index)"
            >
              {{ item.name }}
            </view>
          </div>
        </scroll-view>
      </div>
    </div>
    <div v-if="childList.length > 1" class="menu-line">
      <div class="label">品类</div>
      <div class="content">
        <scroll-view style="width: 100%" :scroll-x="true">
          <div class="op-flex">
            <view
              class="item"
              v-for="(item, index) in childList"
              :key="index"
              :class="{ active: index === childCurrent }"
              @click="handleClickChild(index)"
            >
              {{ item.name }}
            </view>
          </div>
        </scroll-view>
      </div>
    </div>
  </view>
</template>
<script>
export default {
  props: {
    // 传入列表的上级权限。
    menuPermission: {
      type: String,
      default: ''
    },
    // 是否自动选中第一个
    autoClickFirst: {
      type: Boolean,
      default: false
    },
    // 点击已选择的菜单是否可以取消选中
    clickCancel: {
      type: Boolean,
      default: false
    },
    emptyText: {
      type: String,
      default: ''
    },
    customStyle: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      loaded: false,
      current: -1,
      menuDataList: [],
      childList: [],
      childCurrent: -1
    }
  },
  async created() {
    await this.getUcPermissions()
    this.loaded = true
  },
  methods: {
    // 获取产品模块UC权限
    async getUcPermissions() {
      if (!this.menuPermission) {
        // this.$Toast('请传入权限标识')
        return
      }
      const { data } = await this.$http('common/ucMenuList', {
        menuPermission: this.menuPermission
      })
      const menuDataList = data || []
      if (!menuDataList.length) {
        // this.$Toast('请传入权限标识')
        return
      }
      this.menuDataList = menuDataList[0].children
      // console.log('this.menuDataList', this.menuDataList)

      if ((this.autoClickFirst && this.menuDataList.length) || this.menuDataList.length === 1) {
        this.handleClick(0)
      }
      this.$emit('ready', this.menuDataList)
    },
    handleClick(index) {
      if (this.clickCancel && this.current === index) {
        this.current = -1
        this.childCurrent = -1
        this.childList = []
        this.$emit('change', { item: null, index: -1 })
      } else {
        this.current = index
        const item = this.menuDataList[index]
        if (item.param) {
          this.childCurrent = -1
          this.childList = []
          this.$emit('change', { item, index })
        } else {
          this.childCurrent = -1
          this.childList = item.children
          if (this.childList.length === 1) {
            this.handleClickChild(0)
          }
        }
      }
    },
    handleClickChild(index) {
      if (this.clickCancel && this.childCurrent === index) {
        this.childCurrent = -1
        this.$emit('change', { item: null, index: -1 })
      } else {
        this.childCurrent = index
        this.$emit('change', { item: this.childList[index], index })
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.market-classify-menu {
  padding: 16rpx 24rpx;
  background-color: #fff;
  .emptyText {
    text-align: center;
    font-size: 24rpx;
    color: #666;
  }
  .menu-line {
    display: flex;
    .label {
      margin-right: 24rpx;
      width: fit-content;
      height: 64rpx;
      line-height: 64rpx;
      color: #333;
    }
    .content {
      flex: 1;
      overflow: hidden;
    }
  }
  .menu-line:not(:first-child) {
    margin-top: 16rpx;
  }
  .item {
    min-width: 200rpx;
    height: 64rpx;
    line-height: 64rpx;
    background-color: #f5f5f5;
    border-radius: 40px;
    margin-right: 16rpx;
    font-size: 28rpx;
    font-weight: 400;
    color: #333;
    text-align: center;
    &.active {
      background-color: #2e79ff;
      font-weight: 500;
      color: #fff;
    }
  }
}
</style>
