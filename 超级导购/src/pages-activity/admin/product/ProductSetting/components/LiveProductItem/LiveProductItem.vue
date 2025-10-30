<template>
  <div>
    <div class="item" v-for="(item, index) in list" :key="index" @click="goEdit(item)">
      <div class="content">
        <div class="left">
          <img mode="widthFix" :src="item.isShelves ? imgList[5] : imgList[6]" class="shelves-image" />
          <img mode="widthFix" :src="handlePath(item.firstImg)" />
          <div class="no">{{ index + 1 }}</div>
        </div>
        <div class="right">
          <div class="name">
            <span>{{ item.productName }}</span>
            <img class="edit-icon" mode="widthFix" :src="imgList[0]" />
          </div>
          <div class="brand" v-if="showBrandCategory">{{ item.brandName }}{{ item.categoryName }}</div>
          <div class="cell">剩余总库存：{{ item.stock }}</div>
          <div class="cell">
            直播订金：
            <span class="price">{{ getPriceSuffix(item.priceUnit) }}{{ item.deposit }}{{ getPriceUnit(item.priceUnit) }}</span>
          </div>
          <div class="cell">
            直播价：
            <span class="price">{{ getPriceSuffix(item.priceUnit) }}{{ item.price }}{{ getPriceUnit(item.priceUnit) }}</span>
          </div>
          <div class="sort-button">
            <img mode="widthFix" :src="index !== 0 ? imgList[1] : imgList[3]" @click.stop="sortLiveProduct(item, index, 'up')" />
            <img
              mode="widthFix"
              :src="index !== list.length - 1 ? imgList[2] : imgList[4]"
              @click.stop="sortLiveProduct(item, index, 'down')"
            />
          </div>
        </div>
      </div>
      <div class="footer">
        <CustomButton
          :background="item.recommend ? '#F19048' : '#ffffff'"
          font-size="28rpx"
          :text-color="item.recommend ? '#ffffff' : '#F19048'"
          width="202rpx"
          height="70rpx"
          radius="8rpx"
          border="1px solid #F19048"
          margin="0 12rpx"
          @onClick="recommend(item, index)"
        >
          {{ item.recommend ? '已推荐' : '未推荐' }}
        </CustomButton>
        <CustomButton
          :background="item.isShelves ? '#F19048' : '#ffffff'"
          font-size="28rpx"
          :text-color="item.isShelves ? '#ffffff' : '#F19048'"
          width="202rpx"
          height="70rpx"
          radius="8rpx"
          border="1px solid #F19048"
          margin="0 12rpx"
          @onClick="shelvesLiveProduct(item, index)"
        >
          {{ item.isShelves ? '已上架' : '未上架' }}
        </CustomButton>
        <CustomButton
          :background="item.showPrice ? '#F19048' : '#ffffff'"
          font-size="28rpx"
          :text-color="item.showPrice ? '#ffffff' : '#F19048'"
          width="202rpx"
          height="70rpx"
          radius="8rpx"
          border="1px solid #F19048"
          margin="0 12rpx"
          @onClick="showPrice(item, index)"
        >
          {{ item.showPrice ? '已显示价格' : '未显示价格' }}
        </CustomButton>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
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
    },
    showBrandCategory: {
      type: Boolean,
      default: false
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
  computed: {
    ...mapGetters(['activityUser', 'activityInfo'])
  },
  methods: {
    handlePath,
    getPriceUnit(unit) {
      if (!unit) {
        return ''
      }
      return unit === '元' ? '' : unit
    },
    getPriceSuffix(unit) {
      if (!unit || unit === '元') {
        return '¥'
      } else {
        return ''
      }
    },
    async recommend(item, index) {
      if (item.recommend) {
        const { status, message } = await this.$http('activity/product/updateBatch', [
          {
            id: item.id,
            recommend: 0
          }
        ])
        if (!status) {
          message && this.$Toast(message)
          return
        }
        this.$Toast('取消推荐成功')
      } else {
        const { status, message } = await this.$http('activity/product/recommend', {
          id: item.id,
          activityId: this.activityInfo.id
        })
        if (!status) {
          message && this.$Toast(message)
          return
        }
        this.$Toast('推荐成功')
      }
      item.recommend = item.recommend ? 0 : 1
      this.$emit('updateItem', item, index)
    },
    async sortLiveProduct(item, index, type) {
      if ((index === 0 && type === 'up') || (index === this.list.length - 1 && type === 'down')) {
        return
      }
      const sortList = []
      let target
      sortList.push({
        id: item.id,
        sort: item.sort
      })
      if (type === 'up') {
        target = this.list[index - 1]
      } else {
        target = this.list[index + 1]
      }
      sortList.push({
        id: target.id,
        sort: target.sort
      })
      const { status, message } = await this.$http('activity/product/sortLiveProduct', sortList)
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.$Toast(type === 'up' ? '上移成功' : '下移成功')
      this.$emit('updateSort', index, type === 'up' ? index - 1 : index + 1)
    },
    async showPrice(item, index) {
      const { status, message } = await this.$http('activity/product/showPrice', {
        liveShowProductIds: [item.id],
        showPrice: item.showPrice ? 0 : 1
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.$Toast(item.showPrice ? '取消显示价格成功' : '显示价格成功')
      item.showPrice = item.showPrice ? 0 : 1
      this.$emit('updateItem', item, index)
    },
    async shelvesLiveProduct(item, index) {
      const { status, message } = await this.$http('activity/product/shelvesLiveProduct', {
        liveShowProductIds: [item.id],
        shelves: item.isShelves ? 0 : 1
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.$Toast(item.isShelves ? '下架成功' : '上架成功')
      item.isShelves = item.isShelves ? 0 : 1
      this.$emit('updateItem', item, index)
    },
    goEdit(item) {
      this.$jumpTo({
        name: 'activity-product-LiveSettingDetail',
        params: {
          id: item.id
        }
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
