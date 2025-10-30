<template>
  <div>
    <div class="item" v-for="(item, index) in list" :key="index" @click="goEdit(item)">
      <div class="content">
        <div class="left">
          <img mode="widthFix" :src="item.groupPurchaseProduct.shelves ? imgList[5] : imgList[6]" class="shelves-image" />
          <img mode="widthFix" :src="handlePath(item.groupPurchaseProduct.simpleProductSkuVo.firstImg)" />
          <div class="no">{{ index + 1 }}</div>
        </div>
        <div class="right">
          <div class="name">
            <span>{{ item.groupPurchaseProduct.simpleProductSkuVo.name }}</span>
            <img class="edit-icon" mode="widthFix" :src="imgList[0]" />
          </div>
          <div class="brand">
            {{ item.groupPurchaseProduct.simpleProductSkuVo.brandName }}{{ item.groupPurchaseProduct.simpleProductSkuVo.categoryName }}
          </div>
          <div class="cell">剩余总库存：{{ item.groupPurchaseProduct.stock }}</div>
          <div class="cell">
            拼团价：
            <span class="price">¥{{ item.groupPurchaseProduct.price }}</span>
          </div>
          <div class="cell" v-if="item.groupPurchaseProduct.openDeposit">
            定金：
            <span class="price">¥{{ item.groupPurchaseProduct.deposit }}</span>
          </div>
        </div>
      </div>
      <div class="footer">
        <CustomButton
          :background="item.groupPurchaseProduct.shelves ? '#F19048' : '#ffffff'"
          font-size="28rpx"
          :text-color="item.groupPurchaseProduct.shelves ? '#ffffff' : '#F19048'"
          width="202rpx"
          height="70rpx"
          radius="8rpx"
          border="1px solid #F19048"
          margin="0 12rpx"
          @onClick="shelvesProduct(item, index)"
        >
          {{ item.groupPurchaseProduct.shelves ? '已上架' : '未上架' }}
        </CustomButton>
      </div>
    </div>
  </div>
</template>

<script>
import { handlePath } from '@/utils/tools'
import CustomButton from '@/pages-activity/components/CustomButton.vue'
export default {
  components: {
    CustomButton
  },
  props: {
    list: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    const prev = 'oppeinAI/32lovehome/promotionTools/brand/liveProduct/'
    return {
      imgList: [
        handlePath(prev + 'edit-icon.png', 60, true),
        handlePath(prev + 'up.png', 60, true),
        handlePath(prev + 'down.png', 60, true),
        handlePath(prev + 'gray-up.png', 60, true),
        handlePath(prev + 'gray-down.png', 60, true),
        handlePath(prev + 'shelves.png', 60, true),
        handlePath(prev + 'not-shelves.png', 60, true)
      ]
    }
  },
  methods: {
    handlePath,
    async shelvesProduct(item, index) {
      const { status, message } = await this.$http('activity/product/changeGroupPurchaseProductShelves', [
        {
          id: item.groupPurchaseProduct.id,
          shelves: item.groupPurchaseProduct.shelves ? 0 : 1
        }
      ])
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.$Toast(item.groupPurchaseProduct.shelves ? '下架成功' : '上架成功')
      item.groupPurchaseProduct.shelves = item.groupPurchaseProduct.shelves ? 0 : 1
      this.$emit('updateItem', item, index)
    },
    goEdit(item) {
      uni.setStorageSync('editGroupDetail', item)
      this.$jumpTo({
        name: 'activity-product-GroupSettingDetail'
      })
    },
    refresh() {
      this.$emit('refresh')
    }
  }
}
</script>

<style scoped lang="scss">
@import '../productItem.scss';
</style>
