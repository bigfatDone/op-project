export default {
  value: {
    type: Array,
    default: () => []
  },
  multiple: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  onChange: {
    type: [Function, null],
    default: null
  },
  placeholder: {
    type: String,
    default: '请选择渠道'
  }
}
