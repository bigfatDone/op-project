<script setup>
import {fullOssUrl} from "../../../utils/format";
import {uniNavigateTo} from "../../../utils/uni";
import {ref} from "vue";
import {INSTALLATION_GUIDE, PAGE_TITLE, PRODUCT_MANUAL, TUTORIAL} from "../../installationGuide/constant";

const menuList = [
  {
    name: "我的权益",
    icon: "my-interest",
    path: "/pages/myInterest/index"
  },
  {
    name: PAGE_TITLE[INSTALLATION_GUIDE],
    icon: INSTALLATION_GUIDE,
    path: "/pages/installationGuide/index"
  },
  {
    name: PAGE_TITLE[TUTORIAL],
    icon: TUTORIAL,
    path: "/pages/installationGuide/index"
  },
  {
    name: PAGE_TITLE[PRODUCT_MANUAL],
    icon: PRODUCT_MANUAL,
    path: "/pages/installationGuide/index"
  },
]

function setPath(icon) {
  return fullOssUrl(`/miniprogram/assp-consumer-service/icon/${icon}.png`)
}
const grid = [
  [
    { width: '48px', height: '48px', type: 'circle', marginBottom: "10px" },
    { width: '48px', height: '48px', type: 'circle', marginBottom: "10px" },
    { width: '48px', height: '48px', type: 'circle', marginBottom: "10px" },
    { width: '48px', height: '48px', type: 'circle', marginBottom: "10px" },
  ],
  [
    { width: '48px', height: '12px' },
    { width: '48px', height: '12px' },
    { width: '48px', height: '12px' },
    { width: '48px', height: '12px' },
  ],
]

const isLoading = ref(true)
setTimeout(() => {
  isLoading.value = false
}, 300)
</script>

<template>
  <div class="menu-skeleton" v-show="isLoading">
    <wd-skeleton :row-col="grid" />
  </div>
  <wd-grid v-show="!isLoading">
    <wd-grid-item v-for="(menu, index) in menuList"
                  :key="index"
                  :text="menu.name"
                  icon-size="48px" use-icon-slot>
      <template #icon>
        <wd-img :src="setPath(menu.icon)" height="36px" width="36px"
                @click="uniNavigateTo({url: `${menu.path}?module=${menu.icon}`})" />
      </template>
    </wd-grid-item>
  </wd-grid>
</template>

<style scoped lang="scss">
.menu-skeleton {
  background-color: #FFFFFF;
  padding: 15px;
  :deep(.wd-skeleton__row) {
    margin-bottom: 6px;
  }
}
</style>
