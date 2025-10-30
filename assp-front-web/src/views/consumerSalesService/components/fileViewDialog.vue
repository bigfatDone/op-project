<template>
  <el-dialog
    v-loading="loading"
    title="查看附件"
    :visible.sync="dialogVisible"
    @close="cloeseDialog"
  >
    <op-file-upload
      accept="avi,wmv,mpg,mpeg,mov,rm,ram,swf,flv,mp4,wma,rm,rmvb,flv,mpg,mkv,jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF"
      v-model="fileUrlLists"
      size="mini"
      business-type="Public"
      sysPlatForm="ASSP"
      businessType="Public"
      :isUpload="false"
      :isDelete="false"
    ></op-file-upload>
  </el-dialog>
</template>

<script>
import { defineComponent, watch, ref, onMounted } from "@vue/composition-api";
export default defineComponent({
  props: {
    fileViewDialogVisible: {
      type: Boolean,
      default: false
    },
    fileUrlLists: {
      type: Array,
      default: []
    }
  },
  setup(props, { emit }) {
    let dialogVisible = ref(false);
    let loading = ref(false);
    const cloeseDialog = () => {
      emit("update:fileViewDialogVisible", false);
    };
    watch(
      () => props.fileViewDialogVisible,
      (newVal, oldVal) => {
        dialogVisible.value = newVal;
        setTimeout(() => {
          loading.value = false;
        }, 1500);
      },
      {
        deep: true
      }
    );
    onMounted(() => {
      loading.value = true;
    });
    return {
      dialogVisible,
      cloeseDialog,
      loading
    };
  }
});
</script>

<style lang="scss" scoped>
.imgBox {
  .title {
    margin-bottom: 10px;
    color: #606266;
    margin-left: 4px;
  }
  img {
    width: 200px;
    height: 200px;
    margin: 5px;
  }
  margin-bottom: 20px;
}
.videoBox {
  .title {
    margin-bottom: 10px;
    color: #606266;
    margin-left: 4px;
  }
  video {
    width: 200px;
    height: 200px;
    margin: 5px;
  }
}
::v-deep {
  .el-tooltip {
    display: none !important;
  }
}
</style>
