<script setup>
import {computed, watch} from "vue";
import {useMessage} from "wot-design-uni";
const message = useMessage()
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  showConfirmButton: {
    type: Boolean,
    default: true
  },
  showCancelButton: {
    type: Boolean,
    default: false
  },
  confirmText: {
    type: String,
    default: '我知道了'
  },
  cancelText: {
    type: String,
    default: '取消'
  },
})
const emits = defineEmits(['update:show', 'confirm', 'cancel'])

const dialogVisible = computed({
  get() {
    return props.show;
  },
  set(value) {
    emits("update:show", value);
  },
});

watch(() => dialogVisible, (val) => {
  if(val.value) {
    let showMessageFun = message.alert
    if(props.showCancelButton) {
      showMessageFun = message.confirm
    }
    showMessageFun({
      title: "温馨提示",
      confirmButtonText: props.confirmText,
      cancelButtonText: props.cancelText,
      msg: "您好，我们工作时间为工作日【8:00~20:00】，请您耐心等待，工作人员上班后马上与您联系解决问题，非常感谢您的支持。"
    }).then(() => onShowWorkTimeWarningConfirm()).catch(() => oncancel())
  }
}, { deep: true})
function onShowWorkTimeWarningConfirm() {
  emits('update:show', false)
  emits('confirm', false)
}
function oncancel() {
  emits('cancel', false)
}
</script>

<template>
  <wd-message-box />
</template>

<style scoped lang="scss">

.work-time-show {
  ::v-deep .uv-modal__content__text{
    word-break: break-all;
  }
}
</style>
