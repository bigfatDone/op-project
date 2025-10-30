<template>
  <view class="render">
    <PackageEmpty
      v-if="item.component == 'PackageEmpty'"
      :operationType="operationType"
      :key="item.id"
      :attrs="item.attrs"
      :value="item.value"
      :placeholder="item.placeholder"
    ></PackageEmpty>

    <PackageText
      v-if="item.component == 'PackageText'"
      :operationType="operationType"
      :key="item.id"
      :setting="item.setting"
      :attrs="item.attrs"
      :value="item.value"
    ></PackageText>

    <PackageTextarea
      v-if="item.component == 'PackageTextarea'"
      :operationType="operationType"
      :key="item.id"
      :setting="item.setting"
      :attrs="item.attrs"
      :title="item.title"
      :value="item.value"
      @input="onValueInput($event, item)"
    ></PackageTextarea>

    <PackageTitle
      v-if="item.component == 'PackageTitle'"
      :operationType="operationType"
      :key="item.id"
      :setting="item.setting"
      :align="item.align"
      :type="item.type"
      :value="item.value"
    ></PackageTitle>

    <PackageTab
      v-if="item.component == 'PackageTab'"
      :operationType="operationType"
      :key="item.id"
      :setting="item.setting"
      :attrs="item.attrs"
      :tabList="item.tabList"
      :children="item.children"
      @input="onChildrenInput($event, item)"
    ></PackageTab>

    <PackageSwiper
      v-if="item.component == 'PackageSwiper'"
      :operationType="operationType"
      :key="item.id"
      :attrs="item.attrs"
      :list="item.list"
    ></PackageSwiper>

    <PackageImg
      v-if="item.component == 'PackageImg'"
      :operationType="operationType"
      :key="item.id"
      :image="item.image"
      :imageStyle="item.imageStyle"
    ></PackageImg>

    <PackageImgText
      v-if="item.component == 'PackageImgText'"
      :operationType="operationType"
      :key="item.id"
      :setting="item.setting"
      :title="item.title"
      :text="item.text"
      :image="item.image"
      :imageStyle="item.imageStyle"
    ></PackageImgText>

    <PackageImgList
      v-if="item.component == 'PackageImgList'"
      :operationType="operationType"
      :key="item.id"
      :setting="item.setting"
      :title="item.title"
      :titleTextAlign="item.titleTextAlign"
      :titleFontSize="item.titleFontSize"
      :attrs="item.attrs"
      :dataList="item.dataList"
      :select="item.select"
      @input="onSelectInput($event, item)"
    ></PackageImgList>

    <PackageProduct
      v-if="item.component == 'PackageProduct'"
      :operationType="operationType"
      :key="item.id"
      :setting="item.setting"
      :attrs="item.attrs"
      :dataList="item.dataList"
      :select="item.select"
      :checked="item.checked"
      @input="onSelectInput($event, item)"
      @check="onProductCheck($event, item)"
    ></PackageProduct>

    <PackageCase
      v-if="item.component == 'PackageCase'"
      :operationType="operationType"
      :key="item.id"
      :setting="item.setting"
      :attrs="item.attrs"
      :dataList="item.dataList"
      :select="item.select"
      @input="onSelectInput($event, item)"
    ></PackageCase>
  </view>
</template>

<script>
import PackageCase from './package-case/index.vue'
import PackageEmpty from './package-empty/index.vue'
import PackageImg from './package-img/index.vue'
import PackageImgList from './package-img-list/index.vue'
import PackageImgText from './package-img-text/index.vue'
import PackageProduct from './package-product/index.vue'
import PackageSwiper from './package-swiper/index.vue'
import PackageTab from './package-tab/index.vue'
import PackageText from './package-text/index.vue'
import PackageTextarea from './package-textarea/index.vue'
import PackageTitle from './package-title/index.vue'

export default {
  name: 'PackageRender',
  components: {
    PackageCase,
    PackageEmpty,
    PackageImg,
    PackageImgList,
    PackageImgText,
    PackageProduct,
    PackageSwiper,
    PackageTab,
    PackageText,
    PackageTextarea,
    PackageTitle
  },
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    // 操作类型 用于区分是否编辑状态
    operationType: {
      type: String,
      default: ''
    }
  },
  methods: {
    onValueInput(value, item) {
      item.value = value
      this.$emit('onRenderInput', item)
    },
    onChildrenInput(children, item) {
      item.children = children
      this.$emit('onRenderInput', item)
    },
    onSelectInput(select, item) {
      item.select = select
      this.$emit('onRenderInput', item)
    },
    onProductCheck(checked, item) {
      item.checked = checked
      this.$emit('onRenderInput', item)
    }
  }
}
</script>

<style lang="scss"></style>
