<template>
  <div>
    <el-dialog title="导入明细" :visible.sync="dialogVisible" width="80%">
      <op-table :data="importTableData" :maxHeight="400">
        <op-column
          v-for="column in importTableHeader"
          :key="column.key"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :showOverflowTooltip="true"
        >
          <template slot-scope="scope">
            <span>{{ scope.row[column.key] }}</span>
          </template>
        </op-column>
        <op-column fixed="right" label="操作" width="200">
          <template slot-scope="scope">
            <el-button type="text" @click="previewItem(scope.row, 'import')"
              >预览</el-button
            >
            <el-button type="text" @click="editImportItem(scope.row)"
              >编辑</el-button
            >
            <el-button type="text" @click="deliverImportItem(scope.row)"
              >发布</el-button
            >
          </template>
        </op-column>
      </op-table>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="dialogVisible = false"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <EditImportDialog
      ref="editImportDialog"
      @updateExportList="getImportList"
      :isSys="false"
      :isNew="true"
    ></EditImportDialog>
  </div>
</template>
<script>
import { defineComponent, ref, getCurrentInstance } from "vue-demi";
import projectMixins from "@/views/electronicSignature/mixins/index";
import EditImportDialog from "@/views/electronicSignature/components/editImportDialog";
import electronicSignatureNew from "@/api/electronicSignatureNew";
import { openFeishuLinkPage } from "@/helper/redirectToFeishu";

export default defineComponent({
  name: "EleSIgnImportData",
  mixins: [projectMixins],
  components: {
    EditImportDialog
  },
  setup(props, { emit }) {
    const vm = getCurrentInstance();
    const dialogVisible = ref(false);
    const importDetail = ref({});
    const importTableHeader = ref([]);
    const editTableHeader = ref([]);
    const importTableData = ref([]);
    const editImportDialog = ref(null);
    const openDialog = data => {
      dialogVisible.value = true;
      importDetail.value = data;
      const instanceData = JSON.parse(importDetail.value.instanceData);
      setImportTableHeader(instanceData.headStructureList);
      setImportTableData([data]);
    };
    const setImportTableHeader = headList => {
      importTableHeader.value = [];
      editTableHeader.value = [];
      importTableHeader.value.push({
        name: "序号",
        key: "index",
        type: "index"
      });
      headList.forEach(item => {
        importTableHeader.value.push({
          name: item.name,
          key: item.colKey
        });
      });
      importTableHeader.value.forEach(item => {
        if (
          !["index", "sendStatus", "sendFailReason", "sendDt", "id"].includes(
            item.key
          )
        ) {
          editTableHeader.value.push(item);
        }
      });
    };
    const setImportTableData = list => {
      importTableData.value = [];
      list.forEach(item => {
        const instanceData = JSON.parse(item.instanceData);
        const importTableObj = {};
        importTableObj.id = item.id;
        importTableObj.instanceData = instanceData;
        for (let key in instanceData.instanceData) {
          importTableObj[key] = instanceData.instanceData[key];
        }
        importTableData.value.push(importTableObj);
      });
    };
    const previewItem = (row, type) => {
      electronicSignatureNew
        .previewByTempBusinessKey({
          tempBusinessKey: importDetail.value.tempBusinessKey,
          tempVersion: importDetail.value.tempVersion,
          instanceData: row.instanceData.instanceData
        })
        .then(res => {
          const blob = new Blob([res], { type: "application/pdf" });
          const url = URL.createObjectURL(blob);
          openFeishuLinkPage(url);
        });
    };
    const editImportItem = val => {
      editImportDialog.value.showEditDialog(val, editTableHeader.value);
    };
    const getImportList = () => {
      dialogVisible.value = false;
      emit("updateExportList");
    };
    const deliverImportItem = val => {
      editImportDialog.value.listToDeliver(val);
    };

    return {
      dialogVisible,
      openDialog,
      importDetail,
      importTableHeader,
      editTableHeader,
      importTableData,
      previewItem,
      editImportDialog,
      editImportItem,
      getImportList,
      deliverImportItem
    };
  }
});
</script>
<style lang="scss" scoped></style>
