<template>
  <el-dialog
    title="定义修改历史记录"
    :visible.sync="addDialogVisible"
    width="880px"
    top="10vh"
    append-to-body
    :close-on-click-modal="false"
  >
    <el-table :data="data" v-loading="loading">
      <el-table-column type="index" />
      <el-table-column prop="creator" label="修改人" />
      <el-table-column prop="createDt" label="修改时间" >
        <template v-slot="{ row }">{{ row.createDt | dateFormat }}</template>
      </el-table-column>
      <el-table-column prop="createDt" label="操作" width="120">
        <template v-slot="{ row, $index }">
          <el-button type="primary" @click="getDetail(row, $index)">比对差异</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pages">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="searchParams.pageNo"
        :page-size="searchParams.pageSize"
        layout="prev, next"
        prev-text="上一页"
        next-text="下一页"
      >
      </el-pagination>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button
        type="primary"
        element-loading-text="拼命保存中"
        >确 定</el-button
      >
      <el-button @click="addDialogVisible = false">取 消</el-button>
    </span>
    <monaco-editor-diff-dialog ref="monacoEditorDiffDialog" @on-update="onUpdateDefineConfigDataToLocal"/>
  </el-dialog>
</template>

<script>
import { DefineConfig } from '@/api';
import MonacoEditorDiffDialog from "@/components/flow/history/MonacoEditorDiffDialog";
import bpmnInject from "@/components/mixins/bpmnInject";

export default {
  name: 'FlowDefineHistoryDialog',
  components: {MonacoEditorDiffDialog},
  mixins: [bpmnInject],
  props: {},
  data() {
    return {
      addDialogVisible: false,
      data: [],
      local: null,
      loading: false,
      processDefinitionId: '',
      searchParams: {
        pageNo: 1,
        pageSize: 10
      },
      total: 100,
    };
  },
  watch: {
  },
  methods: {
    async show(item) {
      this.local = JSON.stringify(this.defConfigData || {}, null, 8);
      this.processDefinitionId = item.id
      this.addDialogVisible = true;
      this.loadData()
    },
    loadData() {
      this.loading = true
      this.$request().get(DefineConfig.configLogListSimple, {
        processDefinitionId: this.processDefinitionId,
        ...this.searchParams
      }).then(res => {
        if(res.status) {
          this.loading = false
          this.data = res.data
        }
      })
    },
    async getDetail(row, $index) {
      const detail = await this.$request().get(DefineConfig.configLogDetail.replace('{id}', row.id)).then(res => res.data);
      await this.$refs.monacoEditorDiffDialog.show(
        {
          preCreateDt: this.data?.[$index]?.createDt || null,
          ...detail,
          original: JSON.stringify(JSON.parse(detail.previousDefConfigData || '{}'), null, 8),
          modified: JSON.stringify(JSON.parse(detail.currentDefConfigData || '{}'), null, 8),
          local: this.local,
        }
      );
    },
    onUpdateDefineConfigDataToLocal(defConfigData) {
      this.defConfigData = defConfigData;
      this.__Success('同步成功！');
      this.addDialogVisible = false;
    },
    handleSizeChange(size) {
      this.searchParams.pageSize = size;
      this.loadData();
    },
    handleCurrentChange(pageNo) {
      this.searchParams.pageNo = pageNo;
      this.loadData();
    },
  },
  mounted() {
    document.addEventListener('keydown', (e) => {
      if (e.keyCode === 83 && (navigator.platform.match('Mac') ? e.metaKey : e.ctrlKey)) {
        e.preventDefault();
        alert('saved');
      }
    });
  },
};
</script>

<style scoped>
.pages {
  text-align: center;
  margin-top: 8px;
}
</style>
