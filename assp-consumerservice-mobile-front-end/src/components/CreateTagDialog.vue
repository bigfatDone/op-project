<template>
  <wd-message-box />
</template>

<script setup>
import {ref} from "vue";
import {useMessage} from "wot-design-uni";

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
})
const tagName = ref('')
const emits = defineEmits(['update:show', 'confirm'])
const message = useMessage()
function prompt() {
  message
    .prompt({
      title: '请输入标签',
      inputValue: tagName.value,
      inputPattern: /[\u4e00-\u9fa5]+/,
      inputError: "至少输入一个中文字符！",
      inputPlaceholder: "请输入"
    })
    .then((resp) => {
      console.log(resp)
      console.log('tagName', tagName.value)
      console.log('tagName：resp', resp.value)
      emits('confirm', resp.value)
    })
    .catch((error) => {
      console.log(error)
    })
}
defineExpose({
  prompt
})
</script>

<style scoped>

</style>
