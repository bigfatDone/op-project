<template>
  <div class="fullheight">
    <ht-table
      @load="loadData"
      :data="data"
      :pageResult="pageResult"
      :selection="true"
      :show-export="false"
      :show-custom-column="false"
      ref="htTable"
    >
      <template v-slot:toolbar>
        <el-button size="small" @click="addSet()" icon="el-icon-plus"
          >添加</el-button
        >
        <ht-delete-button
          :url="deleteUrl"
          :htTable="$refs.htTable"
          @after-delete="afterDelete"
          >删除</ht-delete-button
        >
      </template>
      <template>
        <ht-table-column type="index" width="50" align="center" label="序号" />
        <ht-table-column prop="urlReg" label="接口地址">
          <template v-slot="{ row }">
            <el-link
              type="primary"
              @click="openDetail(row)"
              title="点击查看明细"
              >{{ row.urlReg }}</el-link
            >
          </template>
        </ht-table-column>
        <ht-table-column
          prop="moduleType"
          label="模块名称"
          :show-overflow-tooltip="true"
        />
        <ht-table-column prop="type" label="保存时间" width="150">
          <template v-slot="{ row }">
            <el-tag
              v-show="row.saveDays == s.value"
              :type="s.type"
              v-for="s in typeArray"
              :key="s.value"
              >{{ s.text }}</el-tag
            >
          </template>
        </ht-table-column>
        <ht-table-column prop="isSuccess" label="状态" width="120">
          <template v-slot="{ row }">
            <el-tag
              v-show="row.status == s.value"
              :type="s.type"
              v-for="s in statusArray"
              :key="s.value"
              >{{ s.text }}</el-tag
            >
          </template>
        </ht-table-column>
        <ht-table-column prop="remark" label="备注" width="500" />
      </template>
    </ht-table>

    <ht-sidebar-dialog
      width="28%"
      :title="dialogTitle"
      :visible="dialogVisible"
      :before-close="handleClose"
    >
      <el-form v-model="curRow" data-vv-scope="editForm">
        <ht-form-item label="模块名称" required label-width="90px">
          <ht-input
            v-model="curRow.moduleType"
            class="ht"
            autocomplete="off"
            validate="required"
          ></ht-input>
        </ht-form-item>
        <ht-form-item label="接口地址" required label-width="90px">
          <ht-input
            v-model="curRow.urlReg"
            class="ht"
            autocomplete="off"
            validate="required"
          ></ht-input>
        </ht-form-item>
        <ht-form-item label="保存时间" label-width="90px">
          <ht-radio
            v-model="curRow.saveDays"
            :options="[
              { key: 7, value: '一周(7天)' },
              { key: 30, value: '一个月(30天)' },
              { key: 90, value: '三个月(90天)' },
              { key: 180, value: '半年(180天)' },
              { key: 365, value: '一年(365天)' }
            ]"
          />
        </ht-form-item>
        <ht-form-item label="类型" label-width="90px">
          <ht-radio
            v-model="curRow.status"
            :options="[
              { key: '0', value: '忽略记录' },
              { key: '1', value: '开启记录' }
            ]"
          />
        </ht-form-item>
        <ht-form-item label="备注" label-width="90px">
          <ht-input type="textarea" v-model="curRow.remark" :rows="2" />
        </ht-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <ht-submit-button
          :url="saveUrl"
          :model="curRow"
          request-method="POST"
          scope-name="editForm"
          @after-save-data="
            dialogVisible = false;
            $refs.htTable.load();
          "
          >保存</ht-submit-button
        >
        <el-button @click="dialogVisible = false">取消</el-button>
      </div>
    </ht-sidebar-dialog>
  </div>
</template>
<script>
import req from "@/request.js";
export default {
  components: {},
  data() {
    return {
      defaultProps: {
        children: "children",
        label: "name"
      },
      data: [],
      pageResult: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      curRow: {},
      dialogTitle: "",
      dialogVisible: false,
      statusArray: [
        { text: "关闭", value: "0", type: "danger" },
        { text: "开启", value: "1", type: "success" }
      ],
      typeArray: [
        { text: "一周", value: "7" },
        { text: "一个月", value: "30" },
        { text: "三个月", value: "90" },
        { text: "半年", value: "180" },
        { text: "一年", value: "365" }
      ]
    };
  },
  computed: {
    deleteUrl: function() {
      return window.context.portal + "/sys/sysLogsSettings/v1/removes";
    },
    saveUrl: function() {
      return window.context.portal + "/sys/sysLogsSettings/v1/save";
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
    },
    openDetail(row) {
      this.curRow = JSON.parse(JSON.stringify(row));
      this.dialogTitle = "编辑日志配置";
      this.dialogVisible = true;
    },
    addSet() {
      this.dialogTitle = "添加日志配置";
      this.curRow = {
        moduleType: "",
        urlReg: "",
        status: "1",
        saveDays: 90,
        remark: ""
      };
      this.dialogVisible = true;
    },
    afterDelete() {
      this.$refs.htTable.load();
    },
    loadData(param, cb) {
      req
        .post(req.getContext().portal + "/sys/sysLogsSettings/v1/list", param)
        .then(data => {
          let response = data.data;
          this.data = response.rows;
          this.pageResult = {
            page: response.page,
            pageSize: response.pageSize,
            total: response.total
          };
        })
        .finally(() => cb());
    }
  }
};
</script>

<style lang="scss" scoped>
@import "@/assets/css/element-variables.scss";
.ht {
  width: 400px;
}
.aside-width {
  width: $--aside-width !important;
}
</style>
