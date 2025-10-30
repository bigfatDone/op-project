<template>
  <el-dialog title="温馨提示！"
             v-model="dialogVisible"
             @close="close"
             append-to-body
             width="40%"
             draggable>
    <div class="px-8 text-gray-800 text-[14px] leading-[22px]">
      <div class="font-medium mb-2">尊敬的平台用户:</div>
      <div class="py-2">您好！关于MTDS系统帐号问题指引如下：</div>
      <h1 class="py-2">1、如果已经有账号请直接登录即可，正确的账号形式为：</h1>
      <p class="pl-6 px-3">组织：S+6位数，如S000044</p>
      <p class="pl-6 px-3">用户名：自定义（系统管理员创建）</p>
      <p class="pl-6 px-3">密码：至少8位数，必须包含数字+英文字母</p>
      <p class="pl-6 px-3">验证码：按照图示输入即可</p>
      <h1 class="py-2">2、如果没有MTDS系统账号：</h1>
      <p class="pl-3">
        2.1、请先咨询商场负责人，商场负责人告知组织编码及账号后即可按照第一步直接登录；
      </p>
      <p class="pl-3">
        2.2、如果商场负责人没有拿到商场MTDS账号，烦请咨询经销部的商场管理员获取商场MTDS系统账号
      </p>
      <h1 class="py-2">3、商场负责人拿到账号之后，可以进一步创建所有的子账号，创建账号的方式可直接点击右侧客服平台进入MTDS在线咨询中，输入关键字【新商】即可出现全系列图文PPT指引！如需视频教程可点击客服平台-教学视频-登录账号后根据自身学习模块，选择对应模块观看视频即可！</h1>
      <div class="pl-6 px-3 text-gray-500">以上供参考，感谢您的支持！</div>
    </div>
  </el-dialog>
</template>

<script lang="ts" setup>
import { ElDialog } from 'element-plus'

const emit = defineEmits<{
  (e: 'update:modelValue', isShow: boolean): void
}>();
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const dialogVisible  = computed({
  get() {
    return props.modelValue;
  },
  set(value) {
    emit("update:modelValue", value);
  },
});

const close = () => {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.modal-mask {
  @apply fixed top-0 left-0;
  z-index: 9998;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: table;
  transition: opacity 0.3s ease;
}
.modal-wrapper {
  display: table-cell;
  vertical-align: middle;
}

.modal-enter {
  opacity: 0;
}

.modal-leave-active {
  opacity: 0;
}

.modal-enter .modal-container,
.modal-leave-active .modal-container {
  -webkit-transform: scale(1.1);
  transform: scale(1.1);
}

</style>
