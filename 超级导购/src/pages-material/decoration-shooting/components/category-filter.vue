<template>
  <div class="conditions-panel op-bg-fff">
    <div class="condition op-flex op-flex-xy-center" v-if="filterListOne.length">
      <div class="label">品牌</div>
      <div class="scroll-view">
        <scroll-view style="width: 100%" :scroll-x="true">
          <div class="list op-flex">
            <template v-for="(bitem, index) in filterListOne">
              <div class="item" :class="{ active: filterIndexOne === index }" :key="bitem.id" @click="handleClick('one', index)">
                {{ bitem.name }}
              </div>
            </template>
          </div>
        </scroll-view>
      </div>
    </div>
    <div class="condition op-flex op-flex-xy-center" v-if="filterListTwo.length">
      <div class="label">品类</div>
      <div class="scroll-view">
        <scroll-view style="width: 100%" :scroll-x="true">
          <div class="list op-flex">
            <div
              class="item"
              :class="{ active: filterIndexTwo === index }"
              v-for="(item, index) in filterListTwo"
              :key="item.id"
              @click="handleClick('two', index)"
            >
              {{ item.name }}
            </div>
          </div>
        </scroll-view>
      </div>
    </div>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import { isJSON } from '@/utils/tools'
import env from '@/utils/env'

// mcs - 目录 - 发现页Tab - 装修实拍
const catalogIdConfig = {
  UAT: '894204219384045571',
  PRO: '899794068586156062'
}

export default {
  props: {
    currentBrand: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      categoryId: catalogIdConfig[env.nodeEnvType],
      filterListOne: [],
      filterListTwo: [],
      filterIndexOne: 0,
      filterIndexTwo: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  mounted() {
    this.getCatalogTreePerm()
  },
  methods: {
    // 获取目录
    async getCatalogTreePerm() {
      if (!this.categoryId) {
        this.$Toast('请传入目录标识')
        return
      }
      const { status, data, message } = await this.$http('business/selectCatalogTreePerm', {
        id: this.categoryId,
        hostUserId: this.userInfo?.id
      })
      if (!status) {
        return this.$Toast(message || '目录获取失败')
      }

      // 获取当前目录下子级目录的ids
      const getCatalogIdList = (list = []) => {
        return list.reduce((prev, next) => {
          prev.push(next.id)
          const children = next?.children || []
          if (children.length) {
            prev.push(...getCatalogIdList(children))
          }
          return prev
        }, [])
      }
      // 一级筛选数据
      const _filterListOne = data?.children || []
      _filterListOne.unshift({
        name: '全部',
        catalogIdList: getCatalogIdList(_filterListOne)
      })

      this.filterListOne = _filterListOne.reduce((prev, next, index) => {
        // mcs - 目录 - 编辑 - 拓展数据 - expandInfo
        const _expandInfo = isJSON(next?.expandInfo) ? JSON.parse(next?.expandInfo || '{}') : {}
        // expandInfo.brand: 当前目录对应的品牌
        const _brand = _expandInfo?.brand || next?.mark
        next.expandInfo = _expandInfo
        // 定位激活的筛选项
        if (this.currentBrand && _brand === this.currentBrand) {
          this.filterIndexOne = index
        }
        // expandInfo.showLevel2: 是否展示二级筛选项
        if (_expandInfo?.showLevel2) {
          next.catalogIdList = [...getCatalogIdList(next?.children)]
          const _filterListTwo = (next?.children || []).reduce((prev1, next1) => {
            next1.catalogIdList = [next1.id]
            prev1.push(next1)
            return prev1
          }, [])
          _filterListTwo.unshift({
            name: '全部',
            catalogIdList: next.catalogIdList
          })
          next.children = _filterListTwo
        } else if (!next.catalogIdList) {
          next.catalogIdList = [next.id]
        }
        prev.push(next)
        return prev
      }, [])

      // mcs - 目录 - 编辑 - 拓展数据 - expandInfo.showLevel2: 是否展示二级筛选项
      const curOneData = this.filterListOne[this.filterIndexOne]
      if (curOneData?.expandInfo?.showLevel2) {
        // 二级筛选数据
        this.filterListTwo = curOneData?.children || []
      } else {
        this.filterListTwo = []
      }
      this.confirmData()
    },
    // 确定筛选数据 通知父组件
    confirmData() {
      let currentData = null
      const curTwoData = this.filterListTwo[this.filterIndexTwo]
      if (curTwoData) {
        currentData = curTwoData
      } else {
        currentData = this.filterListOne[this.filterIndexOne]
      }
      this.$emit('confirm', {
        status: !!currentData,
        data: currentData
      })
    },
    // 点击筛选项
    handleClick(type, index) {
      if (type === 'one') {
        this.filterIndexOne = index
        const curOneData = this.filterListOne[index]
        if (curOneData?.expandInfo?.showLevel2) {
          this.filterListTwo = curOneData?.children || []
        } else {
          this.filterListTwo = []
        }
      } else if (type === 'two') {
        this.filterIndexTwo = index
      }
      this.confirmData()
    }
  }
}
</script>
<style lang="scss" scoped>
.conditions-panel {
  .condition {
    height: 80rpx;
    padding: 0 24rpx;
  }
  .label {
    // 18*2+48=36+48=84
    width: 96rpx;
    text-align: center;
    font-size: 28rpx;
    font-weight: 600;
    color: #000;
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
    height: 58rpx;
    line-height: 58rpx;
    font-size: 28rpx;
    font-weight: 400;
    color: #000;
    white-space: nowrap;
    // margin: 0 12rpx;
    &.active {
      height: 58rpx;
      background: #e9f1fc;
      border-radius: 29rpx;
    }
  }
}
</style>
