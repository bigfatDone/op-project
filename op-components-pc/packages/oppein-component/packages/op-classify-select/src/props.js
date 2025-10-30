export default {
  value: {
    type: Array,
    default: () => []
  },
  disabled: {
    type: Boolean,
    default: false
  },
  multiple: {
    type: Boolean,
    default: false
  },
  onFocus: {
    type: Function,
    default: null
  }, //选择框获取焦点事件
  onChange: {
    type: Function,
    default: null
  }
}
