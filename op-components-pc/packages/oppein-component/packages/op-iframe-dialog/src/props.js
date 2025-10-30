export default {
  url: {
    type: String,
    required: true
  },
  title: String,
  width: {
    type: String,
    default: '80%'
  },
  height: {
    type: String,
    default: '700px'
  },
  showFooter: {
    type: Boolean,
    default: false
  },
  onMessage: Function
}
