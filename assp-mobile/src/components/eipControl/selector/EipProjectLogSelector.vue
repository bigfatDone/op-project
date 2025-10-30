<template>
  <div class="eipProjectList">
    <el-table ref="tableData" :data="tableData.list" max-height="300px" border>
      <el-table-column
        v-for="(item, index) in tableKeyList"
        :fixed="item.fixed"
        :key="index"
        :type="item.type"
        :prop="item.prop"
        :label="item.label"
        :width="item.width"
      >
        <template slot-scope="scope">
          <div v-if="item.type === 'index'">{{ scope.$index + 1 }}</div>
          <div v-else-if="item.prop === 'approvalFile'">
            <template>
              <el-link @click="viewFile(scope)" type="primary">
                查看文件
              </el-link>
            </template>
          </div>
          <div v-else>{{ scope.row[item.prop] }}</div>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      class="tablePagination"
      @current-change="tabCurrentChange"
      :current-page="projectListParams.pageNo"
      :page-size="projectListParams.pageSize"
      layout="total, prev, pager, next"
      :total="tableData.total"
    >
    </el-pagination>
    <van-popup
      v-model="dialogVisible"
      closeable
      position="bottom"
      :style="{ height: '70%' }"
    >
      <div style="paddingTop: 50px">
        <op-file-upload
          v-model="attachments"
          :props="props"
          :isDelete="false"
          business-type="Public"
          :isUpload="false"
        ></op-file-upload>
      </div>
    </van-popup>
  </div>
</template>

<script>
import Vue from "vue";
import { Popup } from "vant";
Vue.use(Popup);
export default {
  name: "EipProjectLogSelector",
  data() {
    return {
      tableData: {
        list: [],
        total: 0
      },
      tableKeyList: [
        { prop: "index", label: "序号", width: "50", type: "index" },
        { prop: "eventType", label: "申请类别" },
        { prop: "taskName", label: "发起时所在任务" },
        { prop: "createDt", label: "开始时间" },
        { prop: "lastUpdateDt", label: "结束时间" },
        { prop: "applyDays", label: "申请天数" },
        { prop: "reason", label: "申请原因" },
        { prop: "description", label: "详细说明" },
        { prop: "approvalFile", label: "审批文件" }
      ],
      projectListParams: {
        projectInstanceId: "",
        typeList: ["PAUSE", "DELAY"],
        pageNo: 1,
        pageSize: 10
      },
      dialogVisible: false,
      props: {
        name: "name1",
        src: "url1"
      },
      attachments: []
    };
  },
  mounted() {
    this.projectListParams.projectInstanceId = this.$route.params.instId;
    this.getProjectList();
  },
  methods: {
    tabCurrentChange(val) {
      this.projectListParams.pageNo = val;
      this.getProjectList();
    },
    getProjectList() {
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .post(
          "${ssms}/projectInstanceEvent/pageFindByCriteria",
          this.projectListParams
        )
        .then(result => {
          const res = result.data;
          if (res.status) {
            this.tableData.list = res.data.records;
            this.tableData.total = res.data.total;
          } else {
            this.tableData.list = [];
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    viewFile(data) {
      this.dialogVisible = true;
      const currentLog = this.tableData.list[data.$index];
      this.attachments = JSON.parse(currentLog["attachment"].ossKey);
    }
  }
};
</script>

<style lang="scss" scoped>
.eipProjectList {
  .tablePagination {
    padding-top: 10px;
    text-align: right;
  }
}
</style>
