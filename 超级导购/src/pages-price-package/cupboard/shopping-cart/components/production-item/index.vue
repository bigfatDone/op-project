<template>
  <div class="production-item">
    <div class="pic">
      <image v-if="detail.image" class="picture" :src="handlePath(detail.image)"></image>
    </div>
    <div class="content">
      <div class="info">
        <div class="title" v-if="detail.title">{{ detail.title }}</div>
        <div class="sub-title" v-if="detail.subTitle">{{ detail.subTitle }}</div>
        <template v-if="detail.desc && detail.desc.length">
          <div class="desc" v-for="(desc, di) in detail.desc" :key="di">{{ desc }}</div>
        </template>
        <div class="price-panel" v-if="detail.price">
          <text class="add">+</text>
          <text class="price">{{ detail.price }}</text>
          <text class="unit">元</text>
          <text class="old-price" v-if="detail.oldPrice">原价：{{ detail.oldPrice }}元</text>
        </div>
      </div>
      <div class="btns" v-if="isEdit && actions.length">
        <div class="btn" v-if="actions.indexOf('delete') > -1" @click="$emit('delete', item)">
          <u-icon name="trash" size="40rpx" color="#616161"></u-icon>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { handlePath } from '@/utils/tools'
export default {
  props: {
    item: {
      type: Object,
      default: () => ({})
    },
    isEdit: {
      type: Boolean,
      default: false
    },
    actions: {
      type: Array,
      default: () => []
      // default: () => ['delete']
    }
  },
  computed: {
    detail() {
      const image = this.item?.coverImg
      const at = this.item?.attachmentList || []
      const obj = {
        image: image || (at.length ? at[0].path : ''),
        title: this.item?.skuName, // + (this.item?.leafSkuCategoryName ? `(${this.item.leafSkuCategoryName})` : ''),
        subTitle: this.item?.businessCode,
        // 编辑购物车时，只显示两条描述
        desc: this.isEdit ? (this.item?.desc || []).slice(0, 2) : this.item?.desc,
        price: this.item?.skuCurrentPrice,
        // 参考价格和当前价格相同时 不显示参考价格
        oldPrice: this.item?.skuCurrentPrice === this.item?.skuReferencePrice ? null : this.item?.skuReferencePrice
      }
      // console.log('item detail:', this.item, obj)
      return obj
    }
  },
  methods: {
    handlePath
  }
}
</script>
<style scoped lang="scss">
.production-item {
  display: flex;
  .pic {
    width: 200rpx;
    height: 200rpx;
    background-color: #e7e7e7;
    border-radius: 8rpx;
    margin-right: 32rpx;
    .picture {
      width: 100%;
      height: 100%;
    }
  }
  .content {
    flex: 1;
    display: flex;
    flex-flow: column;
    justify-content: space-between;
  }
  .title {
    font-size: 32rpx;
    font-family: PingFang SC;
    font-weight: 600;
    color: #616161;
    line-height: 2em;
  }
  .sub-title {
    font-size: 28rpx;
    font-family: PingFang SC;
    font-weight: 400;
    color: #e08656;
    line-height: 1.5em;
  }
  .desc {
    font-size: 20rpx;
    font-family: PingFang SC;
    font-weight: 400;
    color: #666666;
    line-height: 1.2em;
    & + .desc {
      margin-top: 8rpx;
    }
  }
  .add {
    color: #616161;
    font-size: 36rpx;
    margin-right: 8rpx;
  }
  .price {
    color: #b7552c;
    font-size: 36rpx;
    // display: inline-block;
    // margin: 0 12rpx;
  }
  .unit {
    color: #616161;
    font-size: 24rpx;
  }
  .old-price {
    margin-left: 24rpx;
    text-decoration: line-through;
    color: #616161;
    font-size: 24rpx;
  }
  .btns {
    display: flex;
    justify-content: flex-end;
  }
}
</style>
