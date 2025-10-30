<template>
  <view class="package-detail__qualified-gift package-detail__card op-m-t-50 op-p-x-lg">
    <view class="package-detail__head">
      <view class="package-detail__head-bg op-flex-xy-center">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="imageConfig.pricePackageTitleGg"
          bgColor="transparent"
          width="390rpx"
          height="100rpx"
        ></sl-image-custom>
        <view class="package-detail__head-title">满额好礼送</view>
      </view>
    </view>

    <view class="qualified-gift__content op-xy-center">
      <sl-image-custom
        :src="handlePath(packageColumnList[0].businessInfoList[0].businessInfo.path)"
        mode="widthFix"
        width="654rpx"
        radius="12rpx"
        bgColor="transparent"
      ></sl-image-custom>
    </view>

    <view
      class="package-detail__item-btn-add op-flex-xy-center"
      @click="handleClickAddItem(packageColumnList[0].businessInfoList[0], 'manehaolisong')"
    >
      <view class="package-detail__item-btn-bg">
        <sl-icon
          v-if="(selectedBusinessIdsData['manehaolisong'] || []).includes(packageColumnList[0].businessInfoList[0].businessId)"
          name="jian"
          color="red"
          size="18"
        ></sl-icon>
        <sl-icon v-else name="jia" color="#ff8845" size="18"></sl-icon>
      </view>
    </view>
  </view>
</template>

<script>
import { imageConfig } from '@/pages-price-package/static/config'
import { handlePathV2 } from '@/utils/tools'
export default {
  props: {
    // 栏目配置
    packageColumnList: {
      type: Array,
      default: () => []
    },
    // 已选数据
    selectedBusinessIdsData: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      imageConfig
    }
  },
  methods: {
    // 处理路径
    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    // 点击添加数据
    handleClickAddItem(item, operationType) {
      const _item = this.$deepClone(item)
      // 当前产品对应的唯一类型
      const uniqueType = operationType
      const ids = [item.id]
      _item.ids = ids
      _item.uniqueType = uniqueType
      _item.businessType = 'gift'
      // 当前产品所属的栏目ID
      _item.columnId = _item.packageColumnId

      // 判断是否已选 再次点击则删除
      const isSelected = (this.selectedBusinessIdsData[uniqueType] || []).includes(item.businessId)
      if (isSelected) {
        this.$emit('handleRemoveData', _item)
        return
      }

      this.$emit('handleAddData', _item)
    }
  }
}
</script>
<style lang="scss" scoped>
.package-detail__qualified-gift {
  position: relative;
  min-height: 200rpx;
  .qualified-gift__content {
    padding-top: 84rpx;
  }
}
</style>
