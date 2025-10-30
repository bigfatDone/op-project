<template>
  <view :class="[setting.marginX ? 'op-p-x-lg' : '']" v-if="renderProductList.length">
    <view class="package-product op-p-x-lg">
      <div class="package-title op-p-y-lg" v-if="attrs.title" :style="titleStyle">
        {{ attrs.title }}
      </div>
      <div class="package-list op-p-t-lg op-flex op-flex-wrap op-flex-between">
        <template v-for="(item, index) in renderProductList">
          <div
            class="package-list-item op-relative"
            :class="[listModelClass, index + 1 > perch ? 'op-m-t-lg' : '']"
            :key="item.productData && item.productData.id ? item.productData.id : index"
            @click="jumpToDetail(index)"
            v-if="!attrs.isPack.value && attrs.collapse === '2' && shrink ? index < perch : true"
          >
            <div v-if="(!attrs.isPack || !attrs.isPack.value) && !isDetail" @click.stop="handleSelect(index)" class="package-custom--add">
              <div class="package-custom--add-bg">
                <sl-icon v-if="item.productData && selectIds.includes(item.productData.id)" name="jian" color="red" size="16"></sl-icon>
                <sl-icon v-else name="jia" color="#4378FF" size="16"></sl-icon>
              </div>
            </div>
            <div class="content" :style="{ 'border-radius': perch < 4 ? '16rpx' : '8rpx' }">
              <div class="item-img-box">
                <sl-image-custom
                  height="100%"
                  mode="heightFix"
                  bgColor="f3f3f3"
                  :src="handlePath(item.productData.coverImage || DEFAULT_NO_DATA_IMAGE, Math.floor(800 / perch))"
                ></sl-image-custom>
              </div>
            </div>
            <div class="op-flex-xy-center op-flex-between">
              <div class="title" :class="{ 'op-nowrap': perch > 1 }" v-if="item.productData && item.productData.title">
                {{ item.productData.title }}
              </div>
            </div>
            <div class="op-flex op-m-t-sm" v-if="attrs.showPrice && !attrs.isPack.value">
              <div class="price" v-if="item.productData.price || item.productData.originalPrice">
                {{ item.productData.price ? `${item.productData.price}元` : `${item.productData.originalPrice}元` }}
              </div>
              <div class="original-price op-m-l-10" v-if="item.productData.originalPrice && item.productData.price">
                {{ `${item.productData.originalPrice}元` }}
              </div>

              <div class="no-price" v-if="!item.productData.price && !item.productData.originalPrice">暂无价格</div>
            </div>
          </div>
        </template>
        <div
          class="package-list-item hide"
          style="height: 1rpx"
          :class="listModelClass"
          v-for="otherItem in getFlexPerchLength(renderProductList.length, perch)"
          :key="otherItem"
        />
      </div>

      <div v-if="attrs.isPack.value" class="op-flex-xy-center op-flex-between op-p-b-lg">
        <div class="op-flex pack-price-box">
          <div class="price" v-if="attrs.isPack.price">
            +{{ attrs.isPack.price }}元{{ attrs.isPack.unit ? `/` + attrs.isPack.unit : '' }}
          </div>
          <div class="original-price op-m-l-10" v-if="attrs.isPack.originalPrice">
            {{ attrs.isPack.originalPrice }}元{{ attrs.isPack.unit ? `/` + attrs.isPack.unit : '' }}
          </div>
          <div class="no-price" v-if="!attrs.isPack.price && !attrs.isPack.originalPrice">暂无价格</div>
        </div>

        <div v-if="!isDetail" @click="handleCheck(index)">
          <sl-icon v-if="checked" name="jian" color="red" size="16"></sl-icon>
          <sl-icon v-else name="jia" color="#4378FF" size="16"></sl-icon>
        </div>
      </div>
      <view class="op-flex-xy-center op-p-y-lg" @click="handleToggle()" v-else-if="attrs.collapse === '2'">
        <u-icon
          :label="!shrink ? '收起' : '展开'"
          labelPos="left"
          labelSize="22rpx"
          labelColor="#999"
          space="8rpx"
          :name="!shrink ? 'arrow-up' : 'arrow-down'"
          color="#999"
          size="22rpx"
        ></u-icon>
      </view>
    </view>
  </view>
</template>

<script>
import { handlePath, getFlexPerchLength, objectToStyle } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
const listModel = {
  1: 'oneCols',
  2: 'towCols',
  3: 'threeCols',
  4: 'fourCols',
  5: 'fiveCols'
}
export default {
  name: 'PackageProduct',
  props: {
    operationType: {
      type: String,
      default: ''
    },
    // 产品选择列表
    select: {
      type: Array,
      default: () => []
    },
    // 打包状态下是否被选中
    checked: {
      type: Boolean,
      default: false
    },
    setting: {
      type: Object,
      default: () => {
        return {}
      }
    },
    attrs: {
      type: Object,
      default: () => {
        return {}
      }
    },
    dataList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      // 真实渲染的产品列表，会异步获取产品数据更新
      renderProductList: [],
      // 是否折叠
      shrink: this.attrs?.collapse === '2',
      isSingle: this.attrs?.optional === 'single'
    }
  },
  computed: {
    titleStyle() {
      return objectToStyle({
        textAlign: this.attrs.titleTextAlign || 'left',
        fontSize: Number(this.attrs.titleFontSize || 32) + 'rpx'
      })
    },
    perch() {
      return +this.attrs?.listModel || 1
    },
    listModelClass() {
      return listModel[this.perch]
    },
    isDetail() {
      return this.operationType === 'detail'
    },
    // 根据operationType操作类型获取实际产品列表
    productList() {
      let productList = this.dataList
      if (this?.attrs?.isPack?.value) {
        productList = !this.isDetail ? this.dataList : this.checked ? this.dataList : []
      } else if (this.isDetail) {
        productList = this.select
      }
      return (productList || []).reduce((prev, next) => {
        if (next?.productData?.id) {
          prev.push(next)
        }
        return prev
      }, [])
    },
    productIds() {
      return (this.productList || []).map((item) => {
        return item?.productData?.id
      })
    },
    // 已选数据ids
    selectIds() {
      return (this.select || []).map((item) => {
        return item?.productData?.id
      })
    }
  },
  watch: {
    productIds: {
      immediate: true,
      deep: true,
      handler: function () {
        this.getArticleInfoList()
      }
    }
  },
  methods: {
    handlePath,
    getFlexPerchLength,
    // 收缩
    handleToggle() {
      this.shrink = !this.shrink
    },
    // 选择产品
    handleSelect(index) {
      const item = this.productList[index]
      if (this.isSingle) {
        this.select.splice(0, this.select.length)
        this.select.push(item)
      } else {
        const curIndex = this.selectIds.indexOf(item.productData.id)
        if (curIndex > -1) {
          this.select.splice(curIndex, 1)
        } else {
          this.select.push(item)
        }
      }
      this.$emit('input', this.select)
    },
    // 打包模式下：选择产品包
    handleCheck() {
      this.$emit('check', !this.checked)
    },
    // 获取线上产品数据进行更新
    async getArticleInfoList() {
      if (!this.productIds.length) {
        return
      }
      const { status, data: productList } = await this.$http('material/getArticleInfoList', this.productIds, { hasToast: false })
      if (!status || !productList.length) {
        this.renderProductList = this.productList
        return
      }
      const productMapData = (productList || []).reduce((prev, next) => {
        prev[next.id] = next
        return prev
      }, {})
      this.renderProductList = this.productList.reduce((prev, next) => {
        const productData = next?.productData || {}
        const productInfo = productMapData[productData.id] || {}
        prev.push({
          productData: {
            ...productData,
            title: productInfo?.name || productData.title,
            coverImage: productInfo?.url || productData.coverImage,
            categoryId: productInfo?.categoryId,
            businessType: productInfo?.businessType
          }
        })
        return prev
      }, [])
    },
    jumpToDetail(index) {
      const productData = this.renderProductList[index]?.productData || {}
      const { id: articleId, categoryId, businessType } = productData
      if (!articleId || !categoryId) {
        return
      }
      this.$jumpTo({
        name: 'material-good-things-detail',
        params: {
          businessType,
          articleId,
          categoryId,
          marketClassify: ''
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.package-product {
  background-color: #fff;
  border-radius: 16rpx;
}
.package-title {
  font-weight: 500;
  font-size: 32rpx;
  color: #333333;
  border-bottom: 1rpx solid #eee;
}
.package-list {
  border-radius: 16rpx;
  background-color: #fff;
  .package-list-item {
    .content {
      margin-bottom: 16rpx;
      width: 100%;
      background-color: #f3f3f3;
      overflow: hidden;
    }
    .title {
      font-weight: 400;
      font-size: 30rpx;
      color: #333333;
    }
    .price {
      color: #ff0000;
      font-size: 28rpx;
    }
    .original-price {
      font-weight: 400;
      font-size: 28rpx;
      color: #999999;
      text-decoration-line: line-through;
    }
    .no-price {
      font-weight: 400;
      font-size: 28rpx;
      color: #999999;
    }
    &.hide {
      border: none;
      background-color: transparent;
    }
    &.oneCols {
      width: 100%;
      .item-img-box {
        height: 500rpx;
      }
    }
    &.towCols {
      width: calc((100% - 16rpx) / 2);
      .item-img-box {
        height: 240rpx;
      }
    }
    &.threeCols {
      width: calc((100% - 32rpx) / 3);
      .item-img-box {
        height: 152rpx;
      }
      .title {
        font-size: 24rpx;
      }
      .price,
      .original-price,
      .no-price {
        font-size: 22rpx;
      }
    }
    &.fourCols {
      width: calc((100% - 48rpx) / 4);
      .item-img-box {
        height: 112rpx;
      }
      .title {
        font-size: 24rpx;
      }
      .price,
      .original-price,
      .no-price {
        font-size: 22rpx;
      }
    }
    &.fiveCols {
      width: calc((100% - 64rpx) / 5);
      .item-img-box {
        height: 84rpx;
      }
      .title {
        font-size: 24rpx;
      }
      .price,
      .original-price,
      .no-price {
        font-size: 22rpx;
      }
    }
  }
}
.pack-price-box {
  .price {
    color: #ff0000;
    font-weight: 600;
    font-size: 32rpx;
  }
  .original-price {
    font-weight: 400;
    font-size: 32rpx;
    color: #999999;
    text-decoration-line: line-through;
  }
  .no-price {
    font-weight: 400;
    font-size: 30rpx;
    color: #999999;
  }
}
</style>
