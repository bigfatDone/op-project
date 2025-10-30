<template>
  <div class="fullheight" :style="'height:' + formContentHeight + 'px;'">
    <ht-table
      @load="loadData"
      :data="data"
      :pageResult="pageResult"
      :selection="true"
      :showExport="false"
      :quick-search-props="[
        { prop: 'subject', label: '流程标题' },
        { prop: 'procDefName', label: '流程名称' },
        { prop: 'ID_', label: '流程编号' }
      ]"
      ref="htTable"
    >
      <template v-slot:toolbar>
        <el-button-group>
          <ht-delete-button
            v-if="hasPermission('instanceManagerDelete')"
            :url="deleteUrl"
            :htTable="$refs.htTable && $refs.htTable.$refs.htTable"
            @after-delete="afterDelete"
            >删除</ht-delete-button
          >
        </el-button-group>
      </template>

      <template>
        <ht-table-column type="index" width="50" align="center" label="序号" />
        <ht-table-column
          prop="id"
          label="流程编号"
          :hiden="true"
          width="160"
          show-overflow-tooltip
          :sortable="true"
        />
        <ht-table-column
          prop="subject"
          label="流程标题"
          :show-overflow-tooltip="true"
        >
          <template v-slot="{ row }">
            <el-link
              type="primary"
              @click="handleCommand({ row: row, command: 'detail' })"
              title="查看明细"
              >{{ row.subject }}</el-link
            >
          </template>
        </ht-table-column>
        <ht-table-column
          prop="procDefName"
          label="流程名称"
          hidden
          width="150"
          :sortable="true"
        />
        <ht-table-column
          prop="status"
          label="实例状态"
          width="110"
          :filters="statusArray"
        >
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
        <ht-table-column
          prop="createTime"
          label="创建时间"
          width="140"
          :sortable="true"
        />
        <ht-table-column
          prop="endTime"
          label="结束时间"
          hidden
          width="140"
          :sortable="true"
        />
        <ht-table-column
          prop="isForbidden"
          label="是否挂起"
          width="100"
          :filters="isForbidden"
        >
          <template v-slot="{ row }">
            <el-tag
              v-show="row.isForbidden == s.value"
              :type="s.type"
              v-for="s in isForbidden"
              :key="s.value"
              >{{ s.text }}</el-tag
            >
          </template>
        </ht-table-column>
        <ht-table-column prop="creator" label="发起人" width="120" />
        <ht-table-column prop="curNodeName" label="当前节点" width="120" />
        <ht-table-column
          prop="isDele"
          label="是否删除"
          width="100"
          :filters="[
            { text: '未删除', value: '0' },
            { text: '已删除', value: '1' }
          ]"
        >
          <template v-slot="{ row }">
            <el-tag type="danger" v-if="row.isDele == '1'">已删除</el-tag>
            <el-tag v-if="row.isDele == '0'">未删除</el-tag>
          </template>
        </ht-table-column>
        <ht-table-column align="left" label="操作" width="170">
          <template v-slot="{ row }">
            <el-button
              size="mini"
              v-if="row.isDele == '1' && hasPermission('instanceManagerEnd')"
              @click="handleCommand({ row: row, command: 'restore' })"
            >
              恢复
            </el-button>
            <el-button
              size="mini"
              v-if="
                row.isDele != '1' &&
                  row.isForbidden == '1' &&
                  hasPermission('instanceManagerPending')
              "
              @click="handleCommand({ row: row, command: 'isForbidden' })"
            >
              取消挂起
            </el-button>
            <el-button
              size="mini"
              v-if="
                row.isDele != '1' &&
                  row.isForbidden == '0' &&
                  ![
                    'cancel',
                    'adminmanualend',
                    'manualend',
                    'draft',
                    'end'
                  ].includes(row.status) &&
                  hasPermission('instanceManagerPending')
              "
              @click="handleCommand({ row: row, command: 'isForbidden' })"
            >
              挂起
            </el-button>
            <el-button
              type="danger"
              size="mini"
              v-if="
                row.isDele == '0' &&
                  ![
                    'cancel',
                    'adminmanualend',
                    'manualend',
                    'draft',
                    'end'
                  ].includes(row.status) &&
                  hasPermission('instanceManagerEnd')
              "
              @click="handleCommand({ row: row, command: 'doEnd' })"
            >
              终止
            </el-button>
          </template>
        </ht-table-column>
      </template>
    </ht-table>
    <InstanceEndDialog ref="instanceEnd" @onRefresh="afterDelete" />
  </div>
</template>
<script>
import flow from "@/api/flow.js";
import ManagerMixin from "./ManagerMixin.js";
import InstanceEndDialog from "./instanceEndDialog.vue";
import Permission from "@/mixins/permission.js";

export default {
  mixins: [ManagerMixin, Permission],
  components: {
    InstanceEndDialog
  },
  data() {
    return {
      data: [],
      pageResult: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      formContentHeight: 500,
      loadDataUrl: "",
      statusArray: [
        { text: "运行中", value: "running", type: "success" },
        { text: "结束", value: "end", type: "info" },
        { text: "草稿", value: "draft", type: "info" },
        { text: "驳回", value: "back", type: "danger" },
        { text: "驳回到发起人", value: "backToStart", type: "danger" },
        { text: "撤销", value: "cancel", type: "warning" },
        { text: "撤回", value: "revoke", type: "warning" },
        { text: "撤回到发起人", value: "revokeToStart", type: "warning" },
        { text: "终止", value: "manualend", type: "info" },
        { text: "管理员结束", value: "adminmanualend", type: "info" }
      ]
    };
  },
  computed: {
    isForbidden: function() {
      return [
        { text: "正常", value: "0", type: "success" },
        { text: "挂起", value: "1", type: "danger" }
      ];
    },
    deleteUrl: function() {
      return window.context.bpmRunTime + "/runtime/instance/v1/remove";
    },
    saveRoleUrl: function() {
      let preUrl = window.context.uc + "/api/role/v1/role";
      if (this.role.id) {
        preUrl += "/updateRole";
      } else {
        preUrl += "/addRole";
      }
      return preUrl;
    }
  },
  created() {
    if (window.innerHeight) {
      this.formContentHeight = window.innerHeight;
    } else if (document.body && document.body.clientHeight) {
      this.formContentHeight = document.body.clientHeight;
    }
    if (window == top) this.formContentHeight = this.formContentHeight - 150;
  },
  mounted() {
    this.$validator = this.$root.$validator;
  },
  methods: {
    handleCloseMenuPerm() {
      this.dialogVisibleMenuPerm = false;
    },
    loadData(param, cb) {
      param = this.formatQuery(param, "ID_");
      flow
        .getInstPage(param)
        .then(response => {
          this.data = response.rows;
          this.pageResult = {
            page: response.page,
            pageSize: response.pageSize,
            total: response.total
          };
        })
        .finally(() => cb());
    },
    handleCommand(params) {
      switch (params.command) {
        case "detail": //查看
          this.openDetail(params.row);
          break;
        case "restore": //恢复
          this.restore(params.row);
          break;
        case "isForbidden": //挂起/取消挂起
          this.forbiddenOrUnForbiddenInst(params.row);
          break;
        case "doEnd":
          this.$refs.instanceEnd.openPage(params.row);
          break;
        default:
          break;
      }
    },
    openDetail(row) {
      this.$router.push("/inst/" + row.id + "/formModify");
    },
    forbiddenOrUnForbiddenInst(row) {
      let this_ = this;
      flow.forbiddenOrUnForbiddenInst(row).then(response => {
        if (response.state) {
          this_.$message.success(response.message);
          row.isForbidden = row.isForbidden == "1" ? "0" : "1";
        }
      });
    },
    restore(row) {
      let this_ = this;
      flow.restoreInst(row).then(function(data) {
        if (data.state) {
          this_.$message.success(data.message);
          this_.$refs.htTable.load(true);
        } else {
          this_.$message.fail(data.message);
        }
      });
    },
    afterDelete() {
      this.$refs.htTable.load();
    }
  }
};
</script>
<style scoped>
div[aria-invalid="true"] >>> .el-input__inner,
div[aria-invalid="true"] >>> .el-input__inner:focus {
  border-color: #f56c6c;
}

div >>> .el-dialog__body {
  height: calc(100% - 10px);
  padding: 10px;
}

div >>> .el-tabs__content > .el-tab-pane {
  height: 100%;
}
.fullheight >>> .quick-search {
  width: 500px;
}
</style>
