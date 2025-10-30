<template>
  <div>
    <el-dialog title="上传附件" :visible.sync="addFileDialog" width="50%">
      <div>
        <p>支持上传5个，每个限制20M,支持支持jpg/png/jpeg/PDF/Word/Excel</p>
        <op-file-upload
          key="uploadfile"
          appCode="ASSP"
          accept="jpg,png,jpeg,pdf,doc,docx,xls,xlsx"
          subAppCode="ASSPPC001"
          sysPlatForm="ASSP"
          businessType="Public"
          :multiple="true"
          v-model="addFile"
          :maxLength="5"
          :maxSize="20"
          size="small"
        ></op-file-upload>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="addFileDialog = false">取 消</el-button>
        <el-button type="primary" @click="handleFile">确 认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref } from "vue-demi";
import electronicSignature from "@/api/electronicSignature";
import { Message } from "element-ui";

export default defineComponent({
  name: "addFileDialog",
  setup(props) {
    const addFileDialog = ref(false);
    const addFileList = ref([]);
    const addFile = ref([]);
    const eleSignObj = ref({});
    const showAddFileDialog = data => {
      eleSignObj.value = data;
      getOldFile();
      addFileDialog.value = true;
    };
    const getOldFile = () => {
      addFile.value = [];
      electronicSignature
        .getEleSignFileList({
          id: eleSignObj.value.id
        })
        .then(res => {
          if (res.status) {
            res.data.forEach(item => {
              item.name = item.attachmentName;
              item.suffix = item.attachmentType;
            });
            addFile.value = addFile.value.concat(res.data);
          }
        });
    };
    const handleFile = () => {
      electronicSignature
        .eleSignAddFile({
          insId: eleSignObj.value.id,
          attachmentList: addFile.value
        })
        .then(res => {
          if (res.status) {
            Message.success("上传附件成功！");
            addFileDialog.value = false;
          }
        });
    };
    return {
      addFileDialog,
      addFileList,
      addFile,
      eleSignObj,
      showAddFileDialog,
      handleFile
    };
  }
});
</script>

<style scoped></style>
