<script>
import { handlePathV2 } from '@/utils/tools'
import { mapGetters } from 'vuex'
export default {
  props: {
    item: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      showPrice: false,
      spaceList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  async mounted() {
    await this.queryPriceConfig()
    await this.getRelationProduct()
  },
  methods: {
    handlePath: handlePathV2,
    jumpToDetail(item) {
      const categoryId = item.catalogIds ? item.catalogIds.split(',')[0] : ''
      this.$jumpTo({
        name: 'material-good-things-detail',
        params: {
          businessType: 'product',
          articleId: item.id,
          categoryId
        }
      })
    },
    async getRelationProduct() {
      // 取出关联配套产品id
      let relationIds = []
      this.item?.spaceList.forEach((space) => {
        relationIds = relationIds.concat(space.relationProductIdList)
      })
      if (!relationIds.length) {
        return
      }
      const {
        status: salesStatus,
        data: salesData = [],
        message: salesMessage
      } = await this.$http('material/getArticleInfoList', relationIds, { loading: '获取中' })
      if (!salesStatus) {
        this.$Toast(salesMessage || '数据查询失败')
        return
      }
      // 取出mcsId到mcs接口拿数据
      const mcsIds = salesData.map((item) => item.raw.id)
      const {
        status: mcsStatus,
        data: { records: mcsData = [] },
        message: mcsMessage
      } = await this.$http(
        'case/selectProductArticlePage',
        { articleIdList: mcsIds, sortDesc: true, pageNo: 1, pageSize: 100 },
        { loading: '获取中' }
      )
      if (!mcsStatus) {
        this.$Toast(mcsMessage || '内容平台数据获取失败')
        return
      }
      // 过滤掉发布状态和启用状态
      const mcsDataList = mcsData
        .filter((item) => {
          const { productStatus, articleStatus } = item
          return articleStatus === 'published' && (productStatus === true || productStatus === null || productStatus === undefined)
        })
        .map((item) => {
          salesData.forEach((sitem) => {
            if (sitem?.raw?.id === item.id) {
              item.collectNum = sitem.collectNum
              item.praiseNum = sitem.praiseNum
              item.brandShowTagNameList = Array.from(new Set(sitem.brandShowTagNameList))
            }
          })
          return item
        })
      this.item?.spaceList.forEach((space) => {
        space.relationList = []
        mcsDataList.forEach((ditem) => {
          if (space.relationProductIdList.includes(ditem.id)) {
            space.relationList.push(ditem)
          }
        })
        this.spaceList.push(space)
      })
    },
    async queryPriceConfig() {
      const { status, data } = await this.$http('material/priceConfig', { userId: this.userInfo?.id, key: 'showProductPrice' })
      if (!status) {
        return
      }
      this.showPrice = data !== null ? data : true
    }
  }
}
</script>
<template>
  <view class="accessory-products" v-if="spaceList && spaceList.length">
    <view v-for="(space, index) in spaceList" :key="index">
      <view class="product-title">
        {{
          space.spaceCode && dict[`ROOT_MCS_case_space_${space.spaceCode}`]
            ? dict[`ROOT_MCS_case_space_${space.spaceCode}`]
            : space.spaceName
        }}
      </view>
      <view class="product-list">
        <view
          class="product-item"
          v-for="(relation, indexs) in space.relationList"
          :key="indexs"
          :style="{ marginRight: indexs % 2 === 0 ? '10rpx' : '0' }"
          @click="jumpToDetail(relation)"
        >
          <sl-image-custom
            :src="handlePath({ path: relation.coverImage, process: 720 })"
            width="350rpx"
            mode="widthFix"
            :radius="6"
          ></sl-image-custom>
          <view class="product-item-title">{{ relation.title }}</view>
          <view class="product-item-price" v-if="showPrice && relation.productPrice">￥{{ relation.productPrice }}</view>
          <view class="op-m-b-20" style="padding-left: 16rpx" v-if="relation.brandShowTagNameList && relation.brandShowTagNameList.length">
            <scroll-view :scroll-x="true" style="width: 100%; white-space: nowrap">
              <view class="product-item-brandTag op-m-r-10" v-for="(tag, tagIndex) in relation.brandShowTagNameList" :key="tagIndex">
                {{ tag }}
              </view>
            </scroll-view>
          </view>
          <view class="product-item-info">
            <view class="product-item-info-item">
              <sl-icon name="shoucang3" size="24rpx" color="#666"></sl-icon>
              <view class="product-item-info-num">{{ relation.collectNum }}</view>
            </view>
            <view class="product-item-info-item">
              <sl-icon name="dianzan" size="24rpx" color="#666"></sl-icon>
              <view class="product-item-info-num">{{ relation.praiseNum }}</view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.accessory-products {
  .product-title {
    margin-bottom: 24rpx;
    font-size: 36rpx;
    font-weight: 500;
    color: #333;
  }
  .product-list {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    .product-item {
      width: calc(50% - 6rpx);
      box-sizing: border-box;
      margin-bottom: 10rpx;
      border: 1rpx solid #f5f5f5;
      border-radius: 12rpx;
      overflow: hidden;
      padding-bottom: 24rpx;
      .product-item-title {
        width: 100%;
        box-sizing: border-box;
        margin: 20rpx 0 12rpx 0;
        padding: 0 16rpx;
        font-size: 26rpx;
        font-weight: 500;
        color: #000;
        word-break: break-all;
        overflow: hidden;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 1;
      }
      .product-item-price {
        color: red;
        font-size: 30rpx;
        padding: 0 16rpx 12rpx;
      }
      .product-item-brandTag {
        background: #e8efff;
        color: #4378ff;
        padding: 5rpx 12rpx;
        border-radius: 10rpx;
        text-align: center;
        font-size: 22rpx;
        display: inline-block;
      }
      .product-item-info {
        display: flex;
        align-items: center;
        justify-content: space-between;
        color: #666;
        font-size: 24rpx;
        padding: 0 16rpx;
        .product-item-info-item {
          display: flex;
          align-items: center;
          .product-item-info-num {
            margin-left: 8rpx;
          }
        }
      }
    }
  }
}
</style>
