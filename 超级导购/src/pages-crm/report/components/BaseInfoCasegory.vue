<template>
  <sl-collapse title="意向品类" icon="yixiangpinlei" iconColor="#fff" iconSize="24rpx" toggler v-if="showColl">
    <template #content>
      <view>
        <template v-for="(item, index) in brandCategoryList">
          <sl-cell
            :title="item.brandName"
            titleSize="30rpx"
            titleWidth="140rpx"
            padding="24rpx 36rpx 14rpx"
            borderIndent="0 24rpx 0 36rpx"
            :key="index"
            :border="brandCategoryList.length !== index + 1"
          >
            <view class="op-flex-y-center op-flex-end op-flex-wrap">
              <text
                class="tag"
                :class="[brandCategorySelect.includes(categoryItem.brandCategory) ? 'active' : '']"
                @click="clickCategory(categoryItem)"
                v-for="(categoryItem, categoryIndex) in item.children"
                :key="categoryIndex"
              >
                {{ categoryItem.categoryName === '集成家居' ? '衣柜' : categoryItem.categoryName }}
              </text>
            </view>
          </sl-cell>
        </template>
      </view>
    </template>
  </sl-collapse>
</template>

<script>
import { mapGetters } from 'vuex'
export default {
  components: {},
  props: {
    showColl: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      showLine: true,
      brandCategorySelect: [],
      brandCategoryList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  watch: {
    brandCategorySelect: {
      handler(n) {
        const interestCategory = n
        uni.$emit('updateParams', { interestCategory })
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    // 获取用户品牌品类(专业能力)
    async getUserBrandCategory() {
      const { status, data, message } = await this.$http('common/getBrandListByUserId', { userId: this.userInfo.id || '' })
      if (!status) {
        this.$Toast(message || '标签品牌品类失败')
        return
      }
      const brandCategoryList = data.reduce((ele, item) => {
        if (!ele[item.brandName]) {
          ele[item.brandName] = {
            brand: item.brand,
            brandName: item.brandName,
            children: [{ ...item, brandCategory: item.brand + '-' + item.category }]
          }
        } else {
          ele[item.brandName].children.push({
            ...item,
            brandCategory: item.brand + '-' + item.category
          })
        }
        return ele
      }, [])
      this.brandCategoryList = Object.keys(brandCategoryList).map((i) => brandCategoryList[i])
    },
    async initData(category = []) {
      await this.getUserBrandCategory()
      if (category.length) {
        this.brandCategorySelect = category ? category.split(',') : []
      }
    },
    // 选择、取消品牌品类
    clickCategory(item) {
      const index = this.brandCategorySelect.indexOf(item.brandCategory)
      if (index > -1) {
        this.brandCategorySelect.splice(index, 1)
      } else {
        this.brandCategorySelect.push(item.brandCategory)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.tag {
  display: inline-block;
  margin: 0 16rpx 10rpx 0;
  padding: 10rpx 18rpx;
  font-size: 28rpx;
  font-weight: 400;
  color: #787b82;
  border-radius: 4rpx;
  background: #eceff5;
}
.active {
  background: $u-primary;
  color: #fff;
}
</style>
