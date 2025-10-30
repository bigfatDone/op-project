<template>
  <view class="op-component__material-more" v-if="relatedList.length">
    <template>
      <div class="divider-panel">
        <u-divider :text="title" textColor="#888" lineColor="#888"></u-divider>
      </div>

      <view class="op-case-content">
        <view class="op-case-content-box">
          <sl-waterfall :list="relatedList" ref="opWaterfallRef" offsetW="12">
            <template #left="{ leftList }">
              <view style="width: 100%" v-for="(leftItem, leftIndex) in leftList" :key="leftIndex">
                <CaseItem :item="leftItem" type="left"></CaseItem>
              </view>
            </template>
            <template #right="{ rightList }">
              <view style="width: 100%" v-for="(rightItem, rightIndex) in rightList" :key="rightIndex">
                <CaseItem :item="rightItem" type="right"></CaseItem>
              </view>
            </template>
          </sl-waterfall>
        </view>
      </view>
    </template>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools.js'
import { getCurrentPageParam } from '@/utils/uniapi'

import CaseItem from '@/components/business/case-scroll-list/item.vue'

export default {
  components: {
    CaseItem
  },
  props: {
    businessType: {
      type: String,
      default: ''
    },
    categoryId: {
      type: String,
      default: ''
    },
    categoryIdDisabled: {
      type: String,
      default: ''
    },
    list: {
      type: Array,
      default: () => []
    },
    articleId: {
      type: String,
      default: ''
    },
    title: {
      type: String,
      default: '猜你喜欢'
    },
    recurseParent: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      relatedList: []
    }
  },
  computed: {
    marketClassify() {
      const pageParam = getCurrentPageParam() || {}
      return pageParam?.marketClassify
    }
  },
  async mounted() {
    await this.getRelatedList(this.categoryId)
    this.update()
  },
  methods: {
    handlePath(path = '', process) {
      return handlePath(path, process, true)
    },
    update() {
      if (this.$refs.opWaterfallRef) {
        this.$refs.opWaterfallRef.update()
      }
    },
    // 获取素材文章推荐列表
    async getRelatedList(categoryId) {
      if (!categoryId) {
        return
      }
      const params = {
        categoryId,
        showSelf: !this.articleId,
        pageSize: '10',
        recurseParent: this.recurseParent
      }
      const { status, data } = await this.$http('case/guessYourLikesMaterial', params)
      if (!status) {
        return
      }
      this.relatedList = (data || []).reduce((prev, next) => {
        if (next.id !== this.articleId && next.categoryId !== this.categoryIdDisabled) {
          if (!this.list.some((y) => y.id === next.id)) {
            prev.push({
              ...next,
              categoryId: this.categoryId || next.categoryId,
              title: next.name || '',
              businessType: this.businessType || next.businessType || 'MATERIAL',
              coverImg: next.url && this.handlePath(next.url, 720),
              biType: 'material',
              marketClassify: this.marketClassify
            })
          }
        }
        return prev
      }, [])
      if (categoryId !== '14' && this.relatedList.length === 0 && this.recurseParent) {
        await this.getRelatedList('14')
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.op-component__material-more {
  background-image: linear-gradient(180deg, #fefefe 0%, #eeeeee 100%);
  .divider-panel {
    margin: 0 auto;
    width: 523rpx;
    padding-top: 24rpx;
  }
  .op-case-content {
    margin: 12rpx;
  }
  .op-case-content-box {
    overflow: hidden;
  }
}
</style>
