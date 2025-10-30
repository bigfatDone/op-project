<template>
  <view class="op_col_12">列表</view>
</template>

<script>
import CommonMixin from '../static/mixins/CommonMixin'

export default {
  mixins: [CommonMixin],
  props: {
    menuList: {
      type: Array,
      default() {
        return []
      }
    }
  },
  data() {
    return {}
  },
  computed: {},
  mounted() {},
  methods: {}
}
</script>
<style lang="scss">
@import '../scss/iconfont.css';
@import '../scss/base_reset.css';
@import '../scss/op_flex.scss';
@import '../scss/op_base.scss';
</style>
