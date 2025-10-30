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
            <span>{{ item.name }}</span>
            <img class="edit-icon" mode="widthFix" :src="imgList[0]" />
          </div>
          <div class="cell">剩余总库存：{{ item.stock }}</div>
          <div class="cell">
            价格：
            <span class="price">¥{{ item.price }}</span>
          </div>
          <div class="cell" v-if="item.openDeposit">
            定金：
            <span class="price">¥{{ item.deposit }}</span>
          </div>
          <div class="sort-button">
            <img mode="widthFix" :src="index !== 0 ? imgList[1] : imgList[3]" @click.stop="sortProduct(item, index, 'up')" />
            <img
              mode="widthFix"
              :src="index !== list.length - 1 ? imgList[2] : imgList[4]"
              @click.stop="sortProduct(item, index, 'down')"
            />
          </div>
        </div>
      </div>
      <div class="footer">
        <CustomButton
          :background="item.isShelves ? '#F19048' : '#ffffff'"
          font-size="28rpx"
          :text-color="item.isShelves ? '#ffffff' : '#F19048'"
          width="202rpx"
          height="70rpx"
          radius="8rpx"
          border="1px solid #F19048"
          margin="0 12rpx"
          @onClick="shelvesProduct(item, index)"
        >
          {{ item.isShelves ? '已上架' : '未上架' }}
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
    async sortProduct(item, index, type) {
      if ((index === 0 && type === 'up') || (index === this.list.length - 1 && type === 'down')) {
        return
      }
      const sortList = []
      let target
      if (type === 'up') {
        target = this.list[index - 1]
      } else {
        target = this.list[index + 1]
      }
      sortList.push({
        id: item.id,
        sort: target.sort
      })
      sortList.push({
        id: target.id,
        sort: item.sort
      })
      const { status, message } = await this.$http('activity/product/moveHelpSeckill', sortList)
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.$Toast(type === 'up' ? '上移成功' : '下移成功')
      this.$emit('updateSort', index, type === 'up' ? index - 1 : index + 1)
    },
    async shelvesProduct(item, index) {
      const url = item.isShelves ? 'banHelpSeckillProducts' : 'groupHelpSeckillProducts'
      const { status, message } = await this.$http('activity/product/' + url, [item.id])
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
        name: 'activity-product-HelpSeckillSettingDetail',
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
