export default {
  props: {
    list: Array,
    instId: String, // 实例id
    hiddenAssignee: {
      // 隐藏处理人
      type: Boolean,
      default: false,
    },
    hiddenComment: {
      // 隐藏处理意见
      type: Boolean,
      default: false,
    },
    hiddenTitle: {
      // 隐藏标题
      type: Boolean,
      default: false,
    },
  },
}
