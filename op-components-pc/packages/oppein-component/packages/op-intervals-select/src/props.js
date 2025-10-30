export default {
  value: {
    type: String,
    default: ''
  },
  optionFilter: {
    type: [Function, null],
    defualt: null
  },
  infiniteStr: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  },
  onChange: {
    type: [Function, null],
    default: null
  },
  onValError: {
    type: [Function, null],
    default: null
  },
  precision: {
    type: Number,
    default: 2
  },
  max: {
    type: Number,
    default: 0
  },
  min: {
    type: Number,
    default: 0
  }
}
