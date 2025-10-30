<script setup lang="ts">
import { OpFieldPanel } from '../op-field-panel/index.ts'
import type { UserChecked } from '../op-uc-all-selector/types.ts'
import { useOpUserSelector } from './function.ts'

const props = withDefaults(defineProps<{
  disabled?: boolean
  placeholder?: string
  excludeUserNoList?: string[]

}>(), {
  disabled: false,
  placeholder: '请选择用户',
})

const userList = defineModel<UserChecked[]>({ default: () => [] })
const { showDialog } = useOpUserSelector(props.excludeUserNoList, 'op-user-selector')
async function handleOpen() {
  try {
    const _users = await showDialog({
      users: userList.value,
    })
    userList.value = _users as UserChecked[]
  }
  catch {
    console.log('cancel')
  }
}
</script>

<template>
  <OpFieldPanel
    v-model="userList"
    :placeholder="placeholder"
    :disabled="disabled"
    @open="handleOpen"
  />
</template>
