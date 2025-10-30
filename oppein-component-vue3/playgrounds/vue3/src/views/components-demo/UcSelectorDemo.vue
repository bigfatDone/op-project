<script lang="ts" setup>
import { OpMarketSelector, OpShopSelector, OpUCAllSelector, OpUserSelector } from '@oppein-component-plus/components'
import type { Collection, MarketChecked, ShopChecked, UserChecked } from '@oppein-component-plus/components/op-uc-all-selector/types'
import { ref } from 'vue'

const users = ref<UserChecked[]>([])

const markets = ref<MarketChecked[]>([])

const shops = ref<ShopChecked[]>([])

const payload = ref<Collection>({
  users: [],
  markets: [],
  skills: [],
  department: [],
  position: [],
  classify: [],
  shops: [],
})
</script>

<template>
  <div>
    <div>用户选择器</div>
    <OpUserSelector v-model="users" />
    <pre class="h-[200px] overflow-y-auto">{{ users }}</pre>
  </div>
  <div>
    <div>商场选择器</div>
    <OpMarketSelector v-model="markets" />
    <pre class="h-[200px] overflow-y-auto">{{ markets }}</pre>
  </div>
  <div>
    <div>门店选择器</div>
    <OpShopSelector v-model="shops" />
    <pre class="h-[200px] overflow-y-auto">{{ shops }}</pre>
  </div>
  <div>
    <div>UC权限选择器</div>
    <OpUCAllSelector v-model="payload" />
    <pre class="h-[200px] overflow-y-auto">{{ payload }}</pre>
  </div>
</template>
