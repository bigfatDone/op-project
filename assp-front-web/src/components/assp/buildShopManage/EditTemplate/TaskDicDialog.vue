<template>
  <el-dialog
    :visible.sync="dialogVisible"
    :title="title"
    :close-on-click-modal="false"
    :before-close="dialogCancel"
    append-to-body
    width="60%"
  >
    <el-container>
      <el-main style="margin-top: 30px">
        <el-table
          v-loading="loading"
          :data="dialogData"
          ref="orgTable"
          stripe
          border
          :height="510"
          @row-click="orgRowClick"
          class="org-table"
          size="medium"
          style="width: 100%"
        >
          <el-table-column align="center" width="50">
            <template slot-scope="scope">
              <!-- class="textRadio" -->
              <el-radio
                :label="scope.$index"
                v-model="choIndex"
                class="textRadio"
                >&nbsp;
              </el-radio>
            </template>
          </el-table-column>
          <el-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          ></el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            prop="statusName"
            label="标签组名称"
            style="width: 100%"
          >
          </el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            prop="statusDesc"
            label="标签组描述"
            style="width: 100%"
          >
          </el-table-column>
        </el-table>
      </el-main>
    </el-container>
    <span slot="footer" class="dialog-footer" style="text-align: center">
      <el-button size="small" type="primary" @click="dialogConfirm"
        >确认</el-button
      >
      <el-button size="small" @click="dialogCancel">取 消</el-button>
    </span>
  </el-dialog>
</template>
<script>
import utils from "@/utils.js";
import req from "@/request.js";

export default {
  props: { classify: String },
  data() {
    return {
      oriClassify: "",
      mainTaskKey: "asspjdygzzllyy",
      sideTaskKey: "asspjdygzlyy",
      dialogVisible: false,
      title: "",
      loading: false,
      dialogData: [],
      choData: [],
      backCall: null,
      choIndex: -1
    };
  },
  watch: {},
  computed: {},
  created() {},
  mounted() {},
  methods: {
    openPage(type, data, backCall) {
      this.loading = true;
      this.backCall = backCall;
      if (this.oriClassify != this.classify) {
        this.oriClassify = this.classify
        req
        .post("${ssms}/projectTemplateApp/pageFindByCriteria", {
          pageNo: 1,
          pageSize: 500,
          belongMarketClassify: this.oriClassify
        })
        .then(
          res => {
            const list =
              res && res.data && res.data.data ? res.data.data.records : [];
            if (list && list[0]) {
              const item = list[0];
              this.mainTaskKey = item.mainTaskKey;
              this.sideTaskKey = item.sideTaskKey;
              this.initPage(type, data);
            } else {
              this.loading = false;
            }
          },
          error => {
            this.loading = false;
          }
        );
      } else {
        this.initPage(type, data);
      }
    },
    initPage(type, data) {
      if (type == 1 || type == 3) {
        this.title = "选择主流任务标签组";
        this.getAllNode(this.mainTaskKey, data);
      } else {
        this.title = "选择支流任务标签组";
        this.getAllNode(this.sideTaskKey, data);
      }
    },
    getAllNode(type, data) {
      this.dialogData = [];
      this.choData = [];
      this.choIndex = -1;
      req
        .get("${portal}/assp/commonFormAppStatus/v1/getJson?appKey=" + type)
        .then(res => {
          console.log(res);
          if (res && res.data && res.data.data && res.data.data.statusList) {
            this.dialogData = res.data.data.statusList;
            if (data) {
              for (var i in this.dialogData) {
                if (
                  data.taskLableAppID == this.dialogData[i].appId &&
                  data.taskLableID == this.dialogData[i].id
                ) {
                  this.choData = [this.dialogData[i]];
                  this.choIndex = i;
                  break;
                }
              }
            }
            this.dialogVisible = true;
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    orgRowClick(row, column, event) {
      this.choData = [row];
      this.choIndex = this.indexArray(this.dialogData, row);
    },
    indexArray(array, item) {
      if (array.length == 0) {
        return -1;
      }
      for (let i = 0; i < array.length; i++) {
        if (JSON.stringify(array[i]) == JSON.stringify(item)) {
          return i;
        }
      }
      return -1;
    },
    dialogConfirm() {
      if (!this.choData || !this.choData.length) {
        this.$message.warning("未选中标签！");
        return;
      }
      this.backCall && this.backCall(this.choData);
      this.dialogVisible = false;
    },
    dialogCancel() {
      this.dialogVisible = false;
    }
  }
};
</script>
<style lang="stylus" scoped>
.el-input__inner[aria-invalid='true'] {
  border-color: #f56c6c;
}

.el-select__tags {
  background: #fff;
  margin-left: 1px;
}

.left-aside {
  border-right: 1px solid #eee;
  padding: 10px;
}
.middle-header {
  height: 52px !important;
}

.org-table {
  width: 100%;
}

.right-aside {
  border-left: 1px solid #eee;
}

.select-aside {
  border-left: 1px solid #eee;
}

.select-header {
  border-bottom: 1px solid #eee;
  height: 52px !important;
}

.select-header > span {
  padding: 10px 0;
  line-height: 53px;
}

.select-tree-div {
  height: 500px;
  overflow-y: auto;
}

>>> .el-dialog {
  margin-top: 8vh !important;
}

>>> .el-dialog__body {
  padding: 0;
}

>>> .el-card__header {
  padding: 10px;
}

>>> .el-card__body {
  padding: 10px;
}

.org-find-card >>> .el-card__header {
  background: #F5F7FA;
}

>>> .el-main {
  padding: 0 20px !important;
}

.button-group {
  width: 70px;
  height: 170px;
  margin: 0px auto;
  position: relative;
  top: 50%;
  -webkit-transform: translateY(-50%);
  -moz-transform: translateY(-50%);
  -ms-transform: translateY(-50%);
  -o-transform: translateY(-50%);
  transform: translateY(-50%);
}

.button-group > button {
  display: block;
  margin: 8px 0;
}
</style>
