<template>
  <div>
    <el-dialog
      title="编辑导入明细信息"
      :visible.sync="editImportDialog"
      width="50%"
      v-loading="diaLoading"
    >
      <div>
        <el-form label-width="250px">
          <el-form-item
            v-for="(item, index) in editImportList"
            :label="`${item.name}:`"
            :key="index"
          >
            <el-input
              v-if="!item.isSys"
              v-model="item.value"
              clearable
              @input="changeInput($event)"
            ></el-input>
            <span v-else>{{ item.value }}</span>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="editImportDialog = false">取 消</el-button>
        <el-button type="primary" @click="editToDeliver">确认并发布</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, getCurrentInstance, ref } from "vue-demi";
import electronicSignature from "@/api/electronicSignature";
import electronicSignatureNew from "@/api/electronicSignatureNew";
import { Message } from "element-ui";

export default defineComponent({
  name: "editImportDialog",
  props: {
    isSys: {
      type: Boolean,
      default: true
    },
    isNew: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const vm = getCurrentInstance();
    const editImportDialog = ref(false);
    const editImportList = ref([]);
    const editData = ref({});
    const diaLoading = ref(false);
    const showEditDialog = (val, tableHeader) => {
      editData.value = val;
      editImportDialog.value = true;
      editImportList.value = [];
      editImportList.value = editImportList.value.concat(tableHeader);
      editImportList.value.forEach(item => {
        item.value = val[item.key];
        if ((item.key.slice(0, 2) === "XT" || item.key === "eleTemplateId") && props.isSys) {
          item.isSys = true;
        }
      });
    };
    const listToDeliver = (row) => {
      editData.value = row;
      editToDeliver();
    }
    const editToDeliver = () => {
      let instanceData = editData.value.instanceData;
      editImportList.value.forEach(item => {
        for (let key in instanceData.instanceData) {
          if (key === item.key) {
            instanceData.instanceData[key] = item.value;
          }
        }
      });
      diaLoading.value = true;
      let ajaxFn = electronicSignature;
      let params = {}
      if (props.isNew) {
        ajaxFn = electronicSignatureNew;
        params = {
          id: editData.value.id,
          instanceData: JSON.stringify(instanceData)
        }
      } else {
        params = {
          insId: editData.value.id,
          instanceData: JSON.stringify(instanceData)
        }
      }
      ajaxFn
        .republishEleTemalate(params)
        .then(res => {
          diaLoading.value = false;
          if (res.status) {
            editImportDialog.value = false;
            Message.success("发布成功");
            emit("updateExportList");
          } else {
            Message((res.debug && res.debug.message) || res.message);
          }
        });
    };
    const changeInput = () => {
      vm.proxy.$forceUpdate();
    };
    return {
      editImportDialog,
      editImportList,
      editData,
      diaLoading,
      showEditDialog,
      editToDeliver,
      changeInput,
      listToDeliver
    };
  }
});
</script>

<style scoped></style>
