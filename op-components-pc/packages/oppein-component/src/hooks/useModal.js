import { ref } from 'vue-demi'
export default function useModal(props) {
  const visible = ref(false)
  const open = () => {
    if (!props.disabled) {
      visible.value = true
    }
  }

  const close = () => {
    visible.value = false
  }
  return {
    visible,

    open,
    close
  }
}
