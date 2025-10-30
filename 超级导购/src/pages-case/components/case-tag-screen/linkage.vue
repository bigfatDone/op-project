<template>
  <u-collapse ref="linkCollapse" :border="false" :value="collapseValue">
    <u-collapse-item v-for="(item, index) in list" :border="false" :key="index" :title="item.name" :name="item.code">
      <view class="tags-popup-scroll-item">
        <view class="tag-list">
          <view class="tag-btn" :class="{ active: isSelectAll(item) }" @click="handSelectAll(item)">全部</view>
          <view
            class="tag-btn op-nowrap"
            v-for="(citem, cindex) in item.tags"
            :class="{ active: (selectedTag[item.code] || []).includes(citem.code) }"
            :key="cindex"
            @click="handleFilter(item, citem)"
          >
            {{ citem.name }}
          </view>
        </view>
      </view>
    </u-collapse-item>
  </u-collapse>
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
  computed: {
    collapseValue() {
      return this.list.map((item) => {
        return item.code
      })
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
    initCollapse() {
      this.$refs.linkCollapse && this.$refs.linkCollapse.init()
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
.tags-popup-scroll-item {
  margin-top: 36rpx;
  .tag-title {
    margin-bottom: 24rpx;
    font-size: 28rpx;
    font-weight: 500;
  }
  .tag-list {
    width: 100%;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    padding-left: 0.5%;
    box-sizing: border-box;
    .tag-btn {
      box-sizing: border-box;
      padding: 0 10rpx;
      width: 30%;
      margin: 0 1.5% 16rpx 1.5%;
      height: 70rpx;
      line-height: 70rpx;
      text-align: center;
      font-size: 24rpx;
      font-weight: 400;
      color: #666;
      background: #eee;
      border-radius: 38rpx;
    }
    .active {
      background: #3278ff;
      color: #fff;
    }
  }
}
</style>
