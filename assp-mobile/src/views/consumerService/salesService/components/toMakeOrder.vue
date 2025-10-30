<template>
  <van-dialog 
    v-model="dialogVisible" 
    :title="title" 
    show-cancel-button 
    confirmButtonText="我知道了"
    confirmButtonColor="#f08519"
    @confirm="confirm"
  >
    <div class="toMakeOrderDialog">
      <template v-if="type === 'makeOrderDialog'">
        <div>1、此操作会收取费用(安维产品除外)</div>
        <div>2、此操作只能报修欧派电器百货产品，合作品牌产品请拨打合作品牌400报修。</div>
        <p>如需继续提交，请点击[我知道了]</p>
      </template>
      <template v-else-if="type === 'openProductionDialog'">
        <div>对于以AS-开头的整装专供产品(含安维服务)，公司将提供免费安装及维修服务</div>
      </template>
    </div>
  </van-dialog>
</template>

<script>
import { defineComponent, ref } from "@vue/composition-api"
import { useRoute, useRouter } from "@/hooks/useVueApi"
import Vue from 'vue'
import { Dialog } from 'vant'

Vue.use(Dialog)

export default defineComponent({
  setup(props, { emit }) {
    const dialogVisible = ref(false)
    const title = ref('')
    const type = ref('')
    const router = useRouter()
    const back = () => {
      router.back()
    }
    const openDialog = (val) => {  
      title.value = val.title
      type.value = val.type
      dialogVisible.value = true
    }
    const confirm = () => {
      dialogVisible.value = false
      if (type.value === 'openProductionDialog') {
        emit('toOpenProductionDialog')
      }
    }
    return {
      dialogVisible,
      title,
      type,
      back,
      openDialog,
      confirm
    }
  }
})
</script>

<style lang="scss" scoped>
  .toMakeOrderDialog {
    padding: 10px 20px;
    color: #606266;
    font-size: 14px;
    line-height: 1.4;
  }
</style>
