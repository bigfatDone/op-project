<script setup lang="ts">
import { OpFieldPanel } from '../op-field-panel/index.ts'
import type { MarketChecked } from '../op-uc-all-selector/types.ts'
import { useMarketSelector } from './function.ts'

const props = withDefaults(defineProps<{
  disabled?: boolean
  placeholder?: string
  excludeUserNoList?: string[]

}>(), {
  disabled: false,
  placeholder: '请选择商场',
})

const marketList = defineModel<MarketChecked[]>({ default: () => [] })
const { showDialog } = useMarketSelector(props.excludeUserNoList, 'op-market-selector')
async function handleOpen() {
  try {
    const _markets = await showDialog({
      markets: marketList.value,
    })
    marketList.value = _markets as MarketChecked[]
  }
  catch {
    console.log('cancel')
  }
}
</script>

<template>
  <OpFieldPanel
    v-model="marketList"
    :config="{
      label: 'orgName',
      value: 'orgId',
    }"
    :placeholder="placeholder"
    :disabled="disabled"
    @open="handleOpen"
  />
</template>
