<template>
  <div>
    <el-dialog :visible.sync="dialogVisible" :width="width" title="地图选择" @close="closed">
      <op-map :lnglat="lnglat" :height="height" @set-marker="handleMark"></op-map>
      <div class="btn-area">
        <el-button type="primary" size="small" @click="submit">确定</el-button>
        <el-button type="primary" size="small" @click="dialogVisible = false">取消</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import OpMap from './main.vue'
const ERROR_TYPE = {
  NO_LOCATION: {
    type: 'no_location',
    message: '没有选择位置'
  }
}
export default {
  name: 'OpDialogMap',
  components: { OpMap },
  props: {
    lnglat: {
      type: [Array, null]
    },
    address: {
      type: String
    },
    height: {
      type: String,
      default: '500px'
    },
    width: {
      type: String,
      default: '80%'
    },
    onError: {
      type: [Function, null],
      default: null
    }
  },
  data() {
    return {
      dialogVisible: false,
      locationData: null
    }
  },
  created() {
    this.dialogVisible = true
  },
  methods: {
    closed() {
      this.$emit('close')
    },
    handleMark(val) {
      this.locationData = val
    },
    submit() {
      if (!this.locationData && this.onError) {
        this.onError(
          {
            type: ERROR_TYPE.NO_LOCATION.type,
            message: ERROR_TYPE.NO_LOCATION.message,
            data: this.locationData
          },
          this.closed
        )
        return
      }
      this.$emit('submit', this.locationData)
      this.dialogVisible = false
    }
  }
}
</script>
<style lang="postcss" scoped>
.btn-area {
  display: flex;
  justify-content: center;
  margin-top: 1em;
}
</style>
