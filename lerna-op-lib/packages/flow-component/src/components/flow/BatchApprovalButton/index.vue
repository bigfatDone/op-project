<template>
  <el-button type="primary" @click="openDialog">批量审批</el-button>
</template>

<script>
import { defineComponent, ref } from 'vue-demi'
import BatchTaskList from '@/components/dialog/BatchTaskList/index'

export default defineComponent({
  name: 'BatchApprovalButton',
  props: {
    params: {
      type: Object,
      default: () => ({}),
    },
  },
  setup(props, { emit }) {
    function openDialog() {
      BatchTaskList({
        params: props.params,
      }).then(res => {
        console.log(res)
      })
    }
    return {
      openDialog,
    }
  },
})
</script>
