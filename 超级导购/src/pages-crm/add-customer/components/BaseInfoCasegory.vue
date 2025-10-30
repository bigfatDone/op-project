<template>
  <sl-collapse title="意向品类" icon="yixiangpinlei" iconColor="#fff" iconSize="24rpx" toggler required>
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
                :class="[
                  brandCategorySelect.includes(categoryItem.brandCategory) ? 'active' : '',
                  brandCategorySelectBefore.includes(categoryItem.brandCategory) ? 'disabled' : ''
                ]"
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
  data() {
    return {
      showLine: true,
      brandCategorySelectBefore: [],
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
        const brandCategoryList = n.map((item) => {
          return {
            brand: item.split('-')[0],
            category: item.split('-')[1]
          }
        }, [])
        uni.$emit('updateParams', { brandCategoryList })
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
        const brandCategorySelect = []
        category.forEach((item) => {
          brandCategorySelect.push(`${item.brand}-${item.category}`)
        })
        this.brandCategorySelectBefore = this.$deepClone(brandCategorySelect)
        this.brandCategorySelect = brandCategorySelect
        this.judgeSelectDecorate()
      }
    },
    // 选择、取消品牌品类
    clickCategory(item) {
      const isEdit = this.brandCategorySelectBefore.indexOf(item.brandCategory) > -1
      if (isEdit) {
        this.$Toast('编辑时不允许取消勾选已选品类')
        return
      }
      const index = this.brandCategorySelect.indexOf(item.brandCategory)
      if (index > -1) {
        this.brandCategorySelect.splice(index, 1)
      } else {
        this.brandCategorySelect.push(item.brandCategory)
      }
      // 没有选择装修品类 清空装管家关联项目数据
      this.judgeSelectDecorate()
    },
    // 判断是否选择装修品类, 触发BaseInfoRecord组件内的关联项目选项
    judgeSelectDecorate() {
      let status = false
      const brandCategorySelect = Array.from(this.brandCategorySelect)
      console.log()
      status = brandCategorySelect.reduce((ele, item) => {
        if (item.includes('_zhuangxiu')) {
          ele = true
        }
        return ele
      }, false)
      uni.$emit('judgeSelectDecorate', status)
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
  &.disabled {
    opacity: 0.5;
  }
}
.active {
  background: $u-primary;
  color: #fff;
}
</style>
