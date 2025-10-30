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
          @selection-change="orgTableSelection"
          class="org-table"
          size="medium"
          style="width: 100%"
        >
          <el-table-column align="center" key="single" width="50" v-if="single">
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
            type="selection"
            align="center"
            width="45"
            key="selection"
            v-else
          ></el-table-column>
          <el-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          ></el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            prop="value"
            label="主流节点编码"
            style="width: 100%"
          >
          </el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            prop="label"
            label="默认节点标题"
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
  props: {},
  data() {
    return {
      single: false,
      dialogVisible: false,
      title: "",
      loading: false,
      dialogData: [],
      choData: [],
      backCall: null,
      choIndex: -1,
      DJItem: null,
      editType: 0,
      hasChoNode: []
    };
  },
  watch: {},
  computed: {},
  created() {},
  mounted() {},
  methods: {
    openPage(type, data, backCall, hasChoNode) {
      this.editType = type;
      this.loading = true;
      this.backCall = backCall;
      this.hasChoNode = hasChoNode || [];
      if (type == 1 || type == 3) {
        this.title = "选择主流节点编码库";
        this.getAllNode("mainstream", data);
      } else {
        this.title = "选择支流节点编码库";
        this.getAllNode("tributary", data);
      }
    },
    getAllNode(type, data) {
      this.dialogData = [];
      this.choData = [];
      this.single = false;
      this.choIndex = -1;
      req
        .get(
          "${ucenterapi}/dict/getDictListByTypeToMTDS?type=ROOT_ASSP_node_code_library_" +
            type
        )
        .then(res => {
          if (res && res.data && res.data.data) {
            this.dialogData = this.formatSeleData(res.data.data);
            if (data) {
              this.single = true;
              for (var i in this.dialogData) {
                if (data.code == this.dialogData[i].value) {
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
    formatSeleData(list) {
      if (this.hasChoNode.length) {
        var newList = [];
        list.forEach(item => {
          if (this.hasChoNode.indexOf(item.value) == -1) {
            newList.push(item);
          }
        });
        return newList;
      } else if (this.editType == 1) {
        var djIndex = -1;
        this.DJItem = list.find((item, index) => {
          djIndex = index;
          return item.value == "MF100";
        });
        list.splice(djIndex, 1);
      }
      return list;
    },
    orgRowClick(row, column, event) {
      if (this.single) {
        this.choData = [row];
        this.choIndex = this.indexArray(this.dialogData, row);
      } else {
        this.$refs.orgTable.toggleRowSelection(row);
      }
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
    orgTableSelection(selection) {
      if (!this.single) {
        this.choData = selection;
      }
    },
    dialogConfirm() {
      if (!this.choData || !this.choData.length) {
        this.$message.warning("未选中任何节点！");
        return;
      }
      if (!this.hasChoNode.length && this.editType == 1)
        this.choData.push(this.DJItem);
      this.choData.sortList("value");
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
