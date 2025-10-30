<template>
  <div>
    <el-dialog :title="title" :visible.sync="dialogVisible" :fullscreen="true">
      <div style="display: flex">
        <iframe
          :src="pdfUrl"
          frameborder="0"
          :width="showRight ? '70%' : '100%'"
          :height="`${windowHeight - 105}px`"
        ></iframe>
        <div class="fileBox" v-if="showRight">
          <div>附件：</div>
          <op-file-upload
            key="uploadfile"
            appCode="ASSP"
            accept="jpg,png,jpeg,pdf,doc,docx,xls,xlsx"
            subAppCode="ASSPPC001"
            sysPlatForm="ASSP"
            businessType="Public"
            :multiple="true"
            v-model="fileList"
            :maxLength="5"
            :maxSize="20"
            size="small"
            :isDelete="false"
            :isUpload="false"
          ></op-file-upload>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref } from "vue-demi";
import electronicSignature from "@/api/electronicSignature";

export default defineComponent({
  name: "fullViewPdf",
  props: {
    pdfUrl: {
      type: String,
      default: ""
    },
    title: {
      type: String,
      default: "全屏预览"
    },
    showRight: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const dialogVisible = ref(false);
    const fileList = ref([]);
    const windowHeight = window.innerHeight;
    const openDialog = row => {
      dialogVisible.value = true;
      if (props.showRight) {
        electronicSignature
          .getEleSignFileList({
            id: row.id
          })
          .then(res => {
            if (res.status) {
              res.data.forEach(item => {
                item.name = item.attachmentName;
                item.suffix = item.attachmentType;
              });
              fileList.value = res.data;
            }
          });
      }
    };
    return {
      dialogVisible,
      windowHeight,
      fileList,
      openDialog
    };
  }
});
</script>

<style lang="scss" scoped>
.fileBox {
  width: 30%;
  padding-left: 10px;
}
</style>
