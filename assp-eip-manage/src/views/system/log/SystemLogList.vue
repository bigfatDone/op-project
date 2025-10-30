<template>
  <div class="fullheight">
    <ht-table
      @load="loadData"
      :data="data"
      :pageResult="pageResult"
      ref="htTable"
    >
      <template v-slot:toolbar>
        <el-input
          placeholder="请输入操作名称"
          v-model="opeName"
          class="input-with-search"
          clearable
        />
        <el-input
          placeholder="请输入请求地址"
          v-model="reqUrl"
          class="input-with-search"
          clearable
        />
        <el-input
          placeholder="请输入执行人"
          v-model="executor"
          class="input-with-search"
          clearable
        />
        <el-input
          placeholder="请输入客户端ip"
          v-model="ip"
          class="input-with-search"
          clearable
        />
        <el-date-picker
          class="date-with-search"
          v-model="executionTime"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          @change="searchData"
          value-format="yyyy-MM-dd HH:mm:ss"
          clearable
        >
        </el-date-picker>
        <el-button-group>
          <el-button
            type="primary"
            size="small"
            @click="searchData"
            icon="el-icon-search"
            >搜索</el-button
          >
          <ht-delete-button
            :url="deleteUrl"
            :htTable="$refs.htTable"
            @after-delete="afterDelete"
            >删除</ht-delete-button
          >
        </el-button-group>
      </template>

      <template>
        <ht-table-column type="index" width="50" align="center" label="序号" />
        <ht-table-column prop="reqUrl" label="请求地址">
          <template v-slot="{ row }">
            <el-link
              type="primary"
              @click="openDetail(row)"
              title="点击查看明细"
              >{{ row.reqUrl }}</el-link
            >
          </template>
        </ht-table-column>
        <ht-table-column
          prop="opeName"
          label="操作名称"
          :sortable="true"
          width="220"
          :show-overflow-tooltip="true"
        ></ht-table-column>
        <ht-table-column
          prop="executionTime"
          label="执行时间"
          :sortable="true"
          width="140"
        />
        <ht-table-column prop="executor" label="执行人" width="160" />
        <ht-table-column prop="ip" label="客户端IP" width="120" />
        <ht-table-column prop="referer" label="referer" width="180" />
        <ht-table-column prop="device" label="设备" width="180" />
        <ht-table-column
          prop="logType"
          label="日志类型"
          width="100"
          :filters="typeArray"
        >
          <template v-slot="{ row }">
            <el-tag
              v-show="row.logType == s.value"
              :type="s.type"
              v-for="s in typeArray"
              :key="s.value"
              >{{ s.text }}</el-tag
            >
          </template>
        </ht-table-column>
        <ht-table-column
          prop="moduleType"
          label="模块类型"
          width="100"
          :filters="statusArray"
        >
          <template v-slot="{ row }">
            <el-tag
              v-show="row.moduleType == s.value"
              :type="s.type"
              v-for="s in statusArray"
              :key="s.value"
              >{{ s.text }}</el-tag
            >
          </template>
        </ht-table-column>
      </template>
    </ht-table>
    <ht-sidebar-dialog
      width="900px"
      title="日志详情"
      :visible="dialogVisible1"
      :before-close="handleClose"
    >
      <el-form class="detail_form">
        <el-row>
          <el-col :span="12">
            <ht-form-item label="操作名称" label-width="80px">{{
              curRow.opeName
            }}</ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item label="执行时间" label-width="80px"
              >{{ curRow.executionTime }}
            </ht-form-item>
          </el-col>
        </el-row>
        <ht-form-item label="执行人" label-width="80px"
          >{{ curRow.executor }}
        </ht-form-item>
        <el-row>
          <el-col :span="12">
            <ht-form-item label="客户端IP" label-width="80px"
              >{{ curRow.ip }}
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item label="请求地址" label-width="80px"
              >{{ curRow.reqUrl }}
            </ht-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <ht-form-item label="referer" label-width="80px"
              >{{ curRow.referer }}
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item label="设备" label-width="80px"
              >{{ curRow.device }}
            </ht-form-item>
          </el-col>
        </el-row>
        <ht-form-item label="请求数据" label-width="80px">
          <div style="height: 200px;">
            <MonacoEditor
              language="json"
              v-model="curRow.opeContent"
              ref="codeEditor"
            ></MonacoEditor>
          </div>
        </ht-form-item>
        <ht-form-item label="返回数据" label-width="80px">
          <div style="height: 400px;">
            <MonacoEditor
              language="json"
              v-model="curRow.respData"
              ref="codeEditor1"
            ></MonacoEditor>
          </div>
        </ht-form-item>
      </el-form>
    </ht-sidebar-dialog>
  </div>
</template>
<script>
import req from "@/request.js";
import MonacoEditor from "@/components/common/MonocoEditor";
export default {
  components: { MonacoEditor },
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
      opeName: "",
      executionTime: "",
      executor: "",
      ip: "",
      reqUrl: "",
      curRow: {},
      dialogVisible1: false,
      statusArray: [
        { text: "用户微服务", value: "assp-uc-eureka" },
        { text: "portal微服务", value: "assp-portal-eureka" },
        { text: "表单微服务", value: "assp-form-eureka" },
        { text: "bpm-model微服务", value: "assp-bpm-model-eureka" },
        { text: "bpm-runtime微服务", value: "assp-bpm-runtime-eureka" }
      ],
      typeArray: [
        { text: "操作日志", value: "操作日志" },
        { text: "登录日志", value: "登录日志" },
        { text: "异常日志", value: "异常日志" }
      ]
    };
  },
  computed: {
    deleteUrl: function() {
      return window.context.portal + "/sys/sysLogs/v1/removes";
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible1 = false;
    },
    openDetail(row) {
      this.curRow = row;
      this.dialogVisible1 = true;
      setTimeout(() => {
        this.$refs.codeEditor.setValue(this.curRow.opeContent);
        this.$refs.codeEditor1.setValue(this.curRow.respData);
      }, 100);
    },
    searchData() {
      const searchAttr = ["opeName", "executor", "ip", "reqUrl"];
      var querys = [];
      searchAttr.forEach(item => {
        if (this[item]) {
          querys.push({
            property: item,
            value: this[item],
            group: "quick",
            relation: "AND",
            operation: "LIKE"
          });
        }
      });
      if (this.executionTime) {
        querys.push({
          property: "executionTime",
          value: this.executionTime,
          group: "quick",
          relation: "AND",
          operation: "BETWEEN"
        });
      }
      var param = { pageBean: this.pageResult };
      if (querys.length) {
        param.querys = querys;
      }
      const loading = this.$loading({ fullscreen: true });
      this.loadData(param, () => {
        loading.close();
      });
    },
    loadData(param, cb) {
      req
        .post(req.getContext().portal + "/sys/sysLogs/v1/list", param)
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
    },
    afterDelete() {
      this.$refs.htTable.load();
    },
    reinvoke(id) {
      let this_ = this;
      req
        .post(req.getContext().portal + "/portal/messageLog/v1/reinvoke/" + id)
        .then(function(response) {
          let data = response.data;
          if (data.state) {
            this_.$message.success(data.message);
            this_.$refs.htTable.load();
          } else {
            this_.$message.fail(data.message);
          }
        });
    },
    signSuccess(id) {
      let this_ = this;
      req
        .post(
          req.getContext().portal + "/portal/messageLog/v1/signSuccess/" + id
        )
        .then(function(response) {
          let data = response.data;
          if (data.state) {
            this_.$message.success(data.message);
            this_.$refs.htTable.load();
          } else {
            this_.$message.fail(data.message);
          }
        });
    }
  }
};
</script>

<style lang="scss" scoped>
@import "@/assets/css/element-variables.scss";

.aside-width {
  width: $--aside-width !important;
}
.input-with-search {
  width: 200px;
  margin-right: 10px;
}
.date-with-search {
  margin-right: 10px;
}
.detail_form >>> .el-form-item__label {
  color: #aaa;
}
</style>
