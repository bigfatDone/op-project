<template>
  <view class="render">
    <DiscoveryEmpty v-if="item.component == 'DiscoveryEmpty'"></DiscoveryEmpty>

    <DiscoveryCallingCard
      v-if="item.component == 'DiscoveryCallingCard'"
      :key="item.id"
      :styles="item.styles"
      :callingCardInfo="callingCardInfo"
      :selectBrand="selectBrand"
      :mtdsUserId="mtdsUserId"
    ></DiscoveryCallingCard>

    <DiscoveryActivity
      v-if="item.component == 'DiscoveryActivity'"
      :key="item.id"
      :image="item.image"
      :styles="item.styles"
      :callingCardInfo="callingCardInfo"
      :selectBrand="selectBrand"
      :mtdsUserId="mtdsUserId"
    ></DiscoveryActivity>

    <DiscoveryCapCube
      v-if="item.component == 'DiscoveryLayout' || item.component == 'DiscoveryLayout2'"
      :key="item.id"
      :component="item.component"
      :styles="item.styles"
      :cube="item.cube"
      :children="item.children"
      :selectBrand="selectBrand"
      :mtdsUserId="mtdsUserId"
    ></DiscoveryCapCube>

    <DiscoveryTitle
      v-if="item.component == 'DiscoveryTitle'"
      :key="item.id"
      :setting="item.setting"
      :align="item.align"
      :type="item.type"
      :value="item.value"
      :selectBrand="selectBrand"
      :mtdsUserId="mtdsUserId"
    ></DiscoveryTitle>

    <DiscoveryImg
      v-if="item.component == 'DiscoveryImg'"
      :key="item.id"
      :image="item.image"
      :title="item.title"
      :styles="item.styles"
      :selectBrand="selectBrand"
      :mtdsUserId="mtdsUserId"
      :itemHeight="itemHeight"
    ></DiscoveryImg>

    <DiscoverySwiper
      v-if="item.component == 'DiscoverySwiper'"
      :key="item.id"
      :setting="item.setting"
      :styles="item.styles"
      :list="item.list"
      :selectBrand="selectBrand"
      :mtdsUserId="mtdsUserId"
      :itemHeight="itemHeight"
    ></DiscoverySwiper>

    <DiscoveryImgList
      v-if="item.component == 'DiscoveryImgList'"
      :key="item.id"
      :setting="item.setting"
      :styles="item.styles"
      :title="item.title"
      :dataList="item.dataList"
      :selectBrand="selectBrand"
      :mtdsUserId="mtdsUserId"
    ></DiscoveryImgList>

    <DiscoveryMenu
      v-if="item.component == 'DiscoveryMenu'"
      :key="item.id"
      :setting="item.setting"
      :styles="item.styles"
      :title="item.title"
      :dataList="item.dataList"
      :selectBrand="selectBrand"
      :mtdsUserId="mtdsUserId"
    ></DiscoveryMenu>
  </view>
</template>

<script>
import DiscoveryEmpty from './f-empty/index.vue'
import DiscoveryCapCube from './f-cap-cube/index.vue'
import DiscoveryTitle from './f-title/index.vue'
import DiscoveryImg from './f-img/index.vue'
import DiscoveryCallingCard from './f-calling-card/index.vue'
import DiscoveryActivity from './f-activity/index.vue'
import DiscoverySwiper from './f-swiper/index.vue'
import DiscoveryImgList from './f-img-list/index.vue'
import DiscoveryMenu from './f-category-menu/index.vue'

export default {
  name: 'DiscoveryCapCube',
  components: {
    DiscoveryEmpty,
    DiscoveryCapCube,
    DiscoveryTitle,
    DiscoveryImg,
    DiscoveryCallingCard,
    DiscoveryActivity,
    DiscoverySwiper,
    DiscoveryImgList,
    DiscoveryMenu
  },
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    callingCardInfo: {
      type: Object,
      default: () => {}
    },
    selectBrand: {
      type: String,
      default: ''
    },
    mtdsUserId: {
      type: String,
      default: ''
    },
    itemHeight: {
      type: [String, Number],
      default: ''
    }
  }
}
</script>

<style lang="scss"></style>
