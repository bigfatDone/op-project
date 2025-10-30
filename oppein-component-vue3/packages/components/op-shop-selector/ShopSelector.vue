<script setup lang="ts">
import { OpFieldPanel } from '../op-field-panel/index.ts'
import type { ShopChecked, ShopIsPhysicalShop } from '../op-uc-all-selector/types.ts'
import { useShopSelector } from './function.ts'

const props = withDefaults(defineProps<{
  disabled?: boolean
  placeholder?: string
  shopIsPhysicalShop?: ShopIsPhysicalShop
  classify?: string[]
}>(), {
  disabled: false,
  placeholder: '请选择门店',
  shopIsPhysicalShop: 1,
})

const shopList = defineModel<ShopChecked[]>({ default: () => [] })
const { showDialog } = useShopSelector(props.classify, props.shopIsPhysicalShop, 'op-shop-selector')
async function handleOpen() {
  try {
    const _shops = await showDialog({
      shops: shopList.value,
    })
    shopList.value = _shops as ShopChecked[]
  }
  catch {
    console.log('cancel')
  }
}
</script>

<template>
  <OpFieldPanel
    v-model="shopList"
    :config="{
      label: 'shopName',
      value: 'shopId',
    }"
    :placeholder="placeholder"
    :disabled="disabled"
    @open="handleOpen"
  />
</template>
