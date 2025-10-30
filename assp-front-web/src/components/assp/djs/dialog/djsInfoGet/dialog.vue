<template>
  <el-dialog :visible.sync="dialogVisible" width="80%" @close="close">
    <djs-info-get :dialogConfig="dialogConfig" :isDialog="true"></djs-info-get>
  </el-dialog>
</template>
<script>
import DjsInfoGet from "../../djsInfoGet";
export default {
  components: { DjsInfoGet },
  data() {
    return {
      dialogVisible: false
    };
  },
  props: {
    dialogConfig: {
      type: Object,
      default: () => {}
    }
  },
  created() {
    this.dialogVisible = true;
  },
  methods: {
    close() {
      this.$emit("close");
    }
  }
};
</script>
