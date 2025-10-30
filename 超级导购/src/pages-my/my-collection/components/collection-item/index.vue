<template>
  <view class="op-collection-item" v-if="item">
    <view class="op-collection-item-image op-flex-x-center op-flex-column" @click="jumpPage(item)" v-if="item.collectType !== 'language'">
      <sl-image
        width="200rpx"
        height="160rpx"
        mode="aspectFit"
        radius="8rpx"
        bg-color="d8d8d8"
        :src="item.imageUrl"
        v-if="fileType === 'IMAGE'"
      ></sl-image>
      <sl-video width="160rpx" height="160rpx" videoWidth="700rpx" v-else-if="fileType === 'VIDEO'" :src="item.imageUrl"></sl-video>
    </view>
    <view
      class="op-flex-1 op-flex op-flex-wrap op-flex-y op-collection-item-info"
      :class="item.collectType !== 'language' ? 'op-flex-end' : 'op-flex-between'"
    >
      <view style="width: 100%" @click="jumpPage(item)">
        <view class="op-collection-item-info-name op-nowrap-2" v-if="item.title">
          {{ item.title }}
        </view>
        <view class="op-collection-item-info-introduce op-nowrap-3">{{ item.info }}</view>
      </view>
      <view
        class="op-m-t-base op-flex op-flex-wrap"
        :class="{ 'op-m-b-10': item.collectType !== 'language' }"
        :style="{ width: item.collectType === 'language' ? 'auto' : '100%' }"
        @click="jumpPage(item)"
      >
        <view v-for="(tag, tagIndex) in item.tagNames || item.labelNameList" :key="tagIndex" class="op-collection-item-info-tag">
          {{ tag }}
        </view>
      </view>
      <view
        class="op-text-right op-m-t-10 op-flex op-flex-end op-flex-items-end"
        :style="{ width: item.collectType === 'language' ? 'auto' : '100%' }"
      >
        <!-- :style="{ width: item.collectType === 'language' ? 'auto' : '100%' }" -->
        <view class="op-collection-item-btn op-m-r-10" @click="topping(item.topping === 1 ? 0 : 1)">
          {{ item.topping === 1 ? '取消置顶' : '置顶' }}
        </view>
        <view class="op-collection-item-btn" @click="cancelCoolect">取消收藏</view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { Modal } from '@/utils/dialog'
import { IMAGE_SUFFIX, VIDEO_SUFFIX } from '@/utils/_var'
import { btnCollector } from '@/utils/tools'
export default {
  props: {
    item: {
      type: Object,
      default: null
    },
    index: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {}
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo']),
    fileType() {
      if (!this.item.imageUrl) {
        return 'IMAGE'
      }
      const suffix = this.item.imgUrl && this.item.imgUrl.split('.').pop().toLocaleUpperCase()
      if (IMAGE_SUFFIX.includes(suffix)) {
        return 'IMAGE'
      }
      if (VIDEO_SUFFIX.includes(suffix)) {
        return 'VIDEO'
      }
      return 'OTHER'
    }
  },
  mounted() {},
  methods: {
    async cancelCoolect() {
      Modal({
        title: '温馨提示',
        content: '确定取消收藏吗?',
        confirm: async () => {
          let params = {
            actionType: 'COLLECT',
            businessId: this.item.businessId
          }
          let api = 'case/behaviorCancel'
          if (this.item.type === 'language') {
            params = {
              salesLanguageId: this.item.id,
              userId: this.userInfo.id,
              isCollection: !this.item.isCollection,
              isTop: !!this.item.isTop,
              operateType: 'collection'
            }
            api = 'material/updateSalesLanguageView'
          }
          const { status, message } = await this.$http(api, params, {
            loading: '请求数据中'
          })
          if (!status) {
            this.loading = 'error'
            uni.showToast({ title: message || '取消收藏失败', icon: 'none' })
            return
          }
          this.$emit('cancel', this.index)
        }
      })
    },
    // 置顶
    async topping(topping = 1) {
      const params = {
        id: this.item.id,
        topping
      }
      const { status, message } = await this.$http('collection/topping', params)
      if (!status) {
        uni.showToast({ title: message || topping === 1 ? '置顶失败' : '取消置顶失败', icon: 'none' })
        return
      }
      this.$emit('confirm', this.index)
    },
    async jumpPage(item) {
      if (item?.deleted === 1) {
        this.$jumpTo({
          name: 'my-collection-soldOut'
        })
      } else {
        let isOboli = false
        const isNotCheck = ['language', 'case']
        if (!item.categoryId && !isNotCheck.includes(item.collectType)) {
          this.$Toast('categoryId 不存在')
          return
        }
        if (item.categoryId && !isNotCheck.includes(item.collectType)) {
          const { status, data } = await this.$http('material/productCategory', { categoryId: item.categoryId }, { loading: false })
          if (status && data && data.tag) {
            const tag = JSON.parse(data.tag)
            const isOppein = tag && tag.some((item) => item.typeCode === 'brand' && item.code === 'brand_oppein')
            if (isOppein) {
              isOboli = false
            } else {
              isOboli = tag && tag.some((item) => item.typeCode === 'brand' && item.code === 'brand_oboli')
            }
          }
        }
        let routeName = ''
        switch (item.collectType) {
          case 'case':
            // eslint-disable-next-line max-len
            // isIndex=yes&origin=case2&selfCode=OSLC&subCode=OSLCH5002&sharerId=undefined&id=6bc3506883c54914873075c0cc821f61&t=1658988666720
            if (
              item.businessType === 'CMS_DJJ_ALBUM' ||
              item.businessType === 'CMS_59800' ||
              item.businessType === 'CMS_OPPEIN_HM_PRODUCT' ||
              item.businessType === 'service_main_promotion_taocan'
            ) {
              let isOboliRes = ''
              let isOboniRes = ''
              if (item.categoryId && item.businessType === 'service_main_promotion_taocan') {
                // 因为在收藏列表无法判断套餐属于哪个事业线，所以需要判断当前文章所属目录是否包含欧铂丽/欧铂尼标签
                await this.selectLabelRelation(item.categoryId)
                isOboliRes =
                  this.labelRelationList.length && this.labelRelationList.some((item) => item.labelCode === 'brand_oboli') ? 'yes' : ''
                isOboniRes =
                  this.labelRelationList.length && this.labelRelationList.some((item) => item.labelCode === 'brand_oboni') ? 'yes' : ''
              }
              this.$jumpTo({
                name: 'mcs-article-detail',
                params: { categoryId: item.categoryId, articleId: item.businessId, isOboli: isOboliRes, isOboni: isOboniRes }
              })
            } else {
              this.$jumpTo({
                name: 'case-info',
                params: { caseId: item.businessId, title: item.businessName || '案例详情', businessType: item.businessType }
              })
            }
            break
          case 'PRODUCT':
          case 'product':
            routeName = 'material-good-things-detail'
            if (['CMS_EHANDBOOK'].includes(item.businessType)) {
              routeName = 'material-kitchen-product-detail'
            }
            this.$jumpTo({
              name: routeName,
              params: {
                articleId: item.businessId,
                categoryId: item.categoryId
              }
            })
            break
          case 'language':
            this.$jumpTo({ name: 'wording-detail', params: { id: item.businessId, hideBtn: true } })
            break
          case 'video':
            this.$jumpTo({ name: 'video-list', params: { videoId: item.businessId, categoryId: item.categoryId } })
            break
          case 'material':
          case 'activity':
          case 'brandCulture':
          case 'certificate':
          case 'generalArticles':
            this.$jumpTo({
              name: 'mcs-article-detail',
              params: { articleId: item.businessId, categoryId: item.categoryId, marketClassify: isOboli ? 'ouboli' : '' }
            })
            break
          default:
        }
      }
    },
    // 获取目录和标签的关联关系
    async selectLabelRelation(categoryId) {
      const { status, data, message } = await this.$http('business/selectLabelRelation', {
        businessId: categoryId,
        businessType: 'catalog'
      })
      if (!status) {
        this.$Toast(message || '目录获取失败')
        return
      }
      this.labelRelationList = data || []
    },
    // 浏览
    async behaviorCreate(item, type) {
      this.biCollectFn(type)
      if (!item.businessType || !type) {
        console.error('业务数据不完整')
        return
      }
      const params = {
        categoryId: item.categoryId,
        businessId: item.businessId,
        businessName: item.businessName,
        businessType: 'service_main_promotion_sales_language',
        actionType: type
      }
      try {
        this.$http('case/behaviorCreate', params, { hasToast: false })
      } catch (error) {
        console.error('behaviorCreate', error)
      }
    },
    // 点赞、收藏、转发等行为取消
    async behaviorCancel(item, type) {
      this.biCollectFn(type)
      if (!type) {
        console.error('业务数据不完整')
        return
      }
      const params = {
        businessId: item.businessId,
        actionType: type
      }
      try {
        this.$http('case/behaviorCancel', params)
      } catch (error) {
        console.error('behaviorCancel', error)
      }
    },
    biCollectFn(type) {
      if (type === 'VIEW') {
        return
      }
      const typeObj = {
        COLLECT: 'collect',
        'CUSTOMER-FAVORITE': 'like',
        DOWNLOAD: 'download',
        CLICK: 'click',
        SHARE: 'share',
        PRAISE: 'praise'
      }
      if (this.biType) {
        btnCollector(`sale-tool-${this.biType}-detail-${typeObj[type]}`)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.op-collection-item {
  display: flex;
  justify-content: space-between;
  position: relative;
  margin-bottom: 12rpx;
  padding: 24rpx;
  border-radius: 12rpx;
  background-color: #fff;
  &-head {
    padding-bottom: 24rpx;
  }
  &-info {
    flex: 1;
    padding-left: 24rpx;
    font-size: 26rpx;
    font-weight: 400;
    position: relative;
    &-name {
      color: #333333;
      font-size: 32rpx;
      font-weight: 500;
      word-break: break-word;
      margin-bottom: 10rpx;
    }
    &-tag {
      background-color: #f1f3f5;
      color: #666;
      border-radius: 4rpx;
      margin: 10rpx;
      line-height: 1;
      padding: 8rpx 16rpx;
      font-size: 24rpx;
      font-weight: 400;
      &:first-child {
        margin-left: 0;
      }
    }
    &-introduce {
      color: #666;
      font-weight: 400;
      font-size: 24rpx;
      padding-right: 140rpx;
      line-height: 36rpx;
    }
  }
  &-btn {
    display: inline-block;
    padding: 8rpx 30rpx;
    border-radius: 25rpx;
    font-size: 24rpx;
    text-align: center;
    background-color: #e2e8ff;
    color: #4367ff;
    &.cancel {
      background-color: #fab6b6;
      color: #fa3534;
    }
  }
}
</style>
