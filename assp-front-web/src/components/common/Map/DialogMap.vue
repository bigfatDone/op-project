<template>
  <div>
    <el-dialog :visible.sync="dialogVisible" :width="width" @close="close">
      <op-map
        :initLocation="initLocation"
        :height="height"
        @handleMark="handleMark"
      ></op-map>
      <div class="btn-area">
        <el-button type="primary" size="small" @click="submit">确定</el-button>
        <el-button type="primary" size="small" @click="dialogVisible = false"
          >取消</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>
<script>
import OpMap from "./map.vue";
export default {
  components: { OpMap },
  props: {
    initLocation: {
      type: Object,
      default: () => {}
    },
    height: {
      type: String,
      default: "500"
    },
    width: {
      type: String,
      default: "80%"
    }
  },
  data() {
    return {
      dialogVisible: false,
      locationData: null
    };
  },
  created() {
    this.dialogVisible = true;
  },
  methods: {
    close() {
      this.$emit("close");
    },
    handleMark(val) {
      this.locationData = val;
    },
    submit() {
      this.$emit("submit", this.locationData);
      this.dialogVisible = false;
    }
  }
};
</script>
<style lang="scss" scoped>
.btn-area {
  display: flex;
  justify-content: center;
  margin-top: 1em;
}
</style>
