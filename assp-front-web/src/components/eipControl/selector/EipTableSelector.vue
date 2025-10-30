<template>
  <div>
    <!-- 样品列表 -->
    <div class="dialog">
      <div class="selectSampleButton">
        <el-button
          v-if="this.permission === 'w'"
          type="primary"
          class="dialogButton"
          @click="getDialogLists('up')"
          >选择上架样品</el-button
        >
      </div>
      <el-dialog
        :title="dialogTitle"
        :visible.sync="dialogTableVisible"
        :before-close="handleClose"
        :destroy-on-close="true"
      >
        <el-table
          :data="dialogData"
          border
          width="60%"
          height="500px"
          @selection-change="handleSelectionChange"
        >
          <el-table-column
            v-if="dialogStatus !== 'replace'"
            type="selection"
            width="55"
            :selectable="tableIsSelect"
          >
          </el-table-column>
          <el-table-column label="选择" width="55" v-else :key="Math.random()">
            <template slot-scope="scope">
              <el-radio
                v-model="replaceedSampleId"
                :label="scope.row.id"
                @change.native="handkeSelectRadio(scope.row)"
                :disabled="!tableIsSelect(scope.row)"
                ><i></i
              ></el-radio>
            </template>
          </el-table-column>
          <el-table-column prop="sampleName" label="名称"></el-table-column>
          <el-table-column prop="series" label="系列"> </el-table-column>
          <el-table-column prop="year" label="年份"></el-table-column>
          <el-table-column prop="sampleType" label="样品类型"></el-table-column>
          <el-table-column
            prop="contractNo"
            label="工厂合同自编号"
          ></el-table-column>
          <el-table-column
            prop="createTime"
            label="下样扣款日期"
          ></el-table-column>
          <el-table-column prop="isCombo" label="记样品套数"></el-table-column>
          <el-table-column prop="totalPrice" label="结算价"></el-table-column>
        </el-table>
        <el-pagination
          @size-change="getDialogLists(dialogStatus)"
          @current-change="getDialogLists(dialogStatus)"
          :current-page.sync="dialogParams.pageBean.page"
          :page-sizes="[10, 20, 50, 100, 200, 300]"
          :page-size.sync="dialogParams.pageBean.pageSize"
          :total="dialogParams.pageBean.total"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
        ></el-pagination>
        <div class="dialogFooter">
          <el-button size="small" type="primary" @click="dialogConfirm()">
            确认
          </el-button>
          <el-button size="small" @click="handleClose()">取 消</el-button>
        </div>
      </el-dialog>
    </div>
    <div class="activeTable">
      <el-table :data="tableData" border style="width: 100%">
        <el-table-column fixed prop="sampleName" label="名称" width="150">
        </el-table-column>
        <el-table-column prop="series" label="系列" width="120">
        </el-table-column>
        <el-table-column prop="year" label="年份" width="120">
        </el-table-column>
        <el-table-column prop="sampleType" label="样品类型" width="120">
        </el-table-column>
        <el-table-column prop="contractNo" label="工厂合同自编号" width="300">
        </el-table-column>
        <el-table-column prop="createTime" label="下样扣款日期" width="120">
        </el-table-column>
        <el-table-column prop="expireTime" label="样品到期整改时间" width="120">
        </el-table-column>
        <el-table-column
          prop="expireSetTime"
          label="样品到期整改时间调整"
          width="120"
        >
        </el-table-column>
        <el-table-column prop="oldSampleName" label="旧样品名称" width="120">
        </el-table-column>
        <el-table-column prop="oldContract" label="旧样合同" width="120">
        </el-table-column>
        <el-table-column prop="oldUpDt" label="旧样上架时间" width="120">
        </el-table-column>
        <el-table-column prop="oldDownDt" label="旧样下架时间" width="120">
        </el-table-column>
        <el-table-column prop="sampleStatus" label="样品状态" width="120">
        </el-table-column>
        <el-table-column label="是否记样品套数" width="120">
          <template slot-scope="{ $index }">
            <el-select
              v-model="tableData[$index].isCombo"
              :disabled="permission !== 'w'"
            >
              <el-option value="是">是</el-option>
              <el-option value="否">否</el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="totalPrice" label="总结算价" width="120">
        </el-table-column>
        <el-table-column
          fixed="right"
          label="操作"
          width="120"
          align="center"
          v-if="this.permission === 'w'"
        >
          <template slot-scope="scope">
            <el-button
              @click="replaceList(scope.row, scope.$index)"
              v-if="scope.row.sampleStatus === '已上架'"
              type="text"
              size="small"
            >
              替换
            </el-button>
            <el-button
              @click="replaceList(scope.row, scope.$index)"
              v-if="
                replaceedSampleLists.some(
                  val => val.contractNo === scope.row.oldContract
                ) && scope.row.sampleStatus === '待上架'
              "
              type="text"
              size="small"
            >
              <span>取消替换</span>
            </el-button>
            <el-button
              type="text"
              size="small"
              @click="deleteList(scope.$index)"
              v-if="isDel(scope.row)"
              >删除</el-button
            >
            <el-button
              type="text"
              size="small"
              @click="downSample(scope.row)"
              v-if="scope.row.sampleStatus !== '已下架'"
            >
              <span v-show="scope.row.sampleStatus === '已上架'">下架</span>
              <span v-show="scope.row.sampleStatus === '待下架'">取消下架</span>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        @size-change="getLists()"
        @current-change="getLists()"
        :current-page.sync="params.pageBean.page"
        :page-sizes="[50, 100, 200, 300]"
        :page-size.sync="params.pageBean.pageSize"
        :total="params.pageBean.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { getAsspApiParams } from "@/helper";
import UcUserSelector from "@/components/ucenterSelector/UcUserSelector.vue";
export default {
  name: "eip-table-selector",
  props: {
    validate: [String, Object],
    value: [Object, Array, String],
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    config: Object,
    isDialog: {
      type: Boolean,
      default: false
    },
    appendToBody: {
      type: Boolean,
      default: false
    },
    resultArray: {
      type: Boolean,
      default: false
    },
    selectCurrent: Boolean,
    departmentId: String
  },
  components: { UcUserSelector },
  data() {
    return {
      // 这次需求的
      tableData: [],
      dialogParams: {
        pageBean: { page: 1, pageSize: 20, total: 0 },
        querys: []
      },
      params: {
        pageBean: { page: 1, pageSize: 50, total: 0 },
        querys: []
      },
      loading: false,
      dialogTableVisible: false,
      dialogData: [],
      selectedLists: [],
      thisReplace: {}, //当前被替换的旧样品
      thisReplaceIndex: null,
      dialogTitle: "",
      replaceedSampleId: "",
      replaceedSample: {}, //选择的替换新样品
      replaceedSampleLists: [], //被替换的样品集合
      replaceNewSampleLists: [], //替换选择的新样品集合
      dialogStatus: "",
      selectedUpLists: [] //上架样品集合
    };
  },
  watch: {
    tableData: {
      handler(val, oldVal) {
        if (val) {
          this.createTimeSort();
        }
        this.params.pageBean.total = this.tableData.length;
        if (val.length > 0 || oldVal.length > 0) {
          this.$emit("input", JSON.stringify(val));
        }
      },
      deep: true
    }
  },
  async mounted() {
    this.$nextTick(_ => {
      if (this.value !== "") {
        this.tableData = JSON.parse(this.value);
      } else {
        this.getSample();
      }
    });
  },
  methods: {
    isDel(row) {
      return this.selectedUpLists.some(item => item.id === row.id);
    },
    // 删除样品
    deleteList(index) {
      this.tableData.splice(index, 1);
      this.selectedUpLists.splice(index, 1);
    },
    replaceList(item, index) {
      if (item.sampleStatus === "待上架") {
        this.$confirm("是否取消替换？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          let oldSample = this.replaceedSampleLists.find(
            list => list.contractNo === item.oldContract
          );
          this.tableData.splice(index, 1, oldSample);
          let replaceSampleIndex = this.replaceNewSampleLists.findIndex(
            val => val.contractNo === item.oldContract
          );
          this.replaceNewSampleLists.splice(replaceSampleIndex, 1);
        });
      } else {
        this.thisReplace = item;
        this.thisReplaceIndex = index;
        this.getDialogLists("replace");
      }
    },
    getDialogLists(status) {
      this.dialogStatus = status;
      switch (status) {
        case "up":
          this.dialogTitle = "选择上架样品";
          break;
        default:
          this.replaceedSampleId = "";
          this.replaceedSample = null;
          this.dialogTitle = "选择替换后样品";
          break;
      }
      this.dialogTableVisible = true;
      let querys = [];
      let SHOP_ID_ = localStorage.getItem("SHOP_ID_");
      let ORGID = localStorage.getItem("ORGID");
      if (status === "up" || status === "replace") {
        querys.push(getAsspApiParams("ORG_ID_", ORGID, "main", "LIKE", "AND"));
        querys.push(
          getAsspApiParams("SAMPLE_STATUS_", "0,4", "main", "IN", "AND")
        );
        querys.push(
          getAsspApiParams("CATEGORY_", "OP-CG0", "main", "EQUAL", "AND")
        );
      } else {
        querys.push(
          getAsspApiParams("SHOP_ID_", SHOP_ID_, "main", "EQUAL", "AND")
        );
        querys.push(
          getAsspApiParams("SAMPLE_STATUS_", "2", "main", "EQUAL", "AND")
        );
      }

      this.dialogParams.querys = querys;
      this.$store
        .dispatch("shopFlow/downListJson", this.dialogParams)
        .then(res => {
          if (res.status === 200) {
            this.dialogData = res.data.rows;
            this.dialogParams.pageBean.total = res.data.total;
          }
        });
    },
    handleSelectionChange(val) {
      this.selectedLists = val;
    },
    handkeSelectRadio(row) {
      this.replaceedSample = row;
    },
    dialogConfirm() {
      if (this.dialogStatus === "up") {
        this.selectedLists.forEach(item => {
          item.sampleStatus = "待上架";
        });
        this.selectedUpLists = [...this.selectedLists, ...this.selectedUpLists];
        this.isSelected(this.selectedLists);
        this.tableData = this.selectedLists.concat(this.tableData);
      } else {
        if (this.replaceedSample !== null) {
          this.replaceedSample.sampleStatus = "待上架";
          this.replaceedSample.oldSampleName = this.thisReplace.sampleName;
          this.replaceedSample.oldContract = this.thisReplace.contractNo;
          this.replaceedSample.oldUpDt = this.thisReplace.upTime;
          this.replaceedSampleLists.push(this.thisReplace);
          this.tableData.splice(this.thisReplaceIndex, 1, this.replaceedSample);
          this.replaceNewSampleLists.push(this.replaceedSample);
        }
      }
      this.dialogTableVisible = false;
    },
    getSample() {
      let querys = [];
      let SHOP_ID_ = localStorage.getItem("SHOP_ID_");
      if (SHOP_ID_ === undefined || SHOP_ID_ === null) {
        let _this = this;
        setTimeout(() => {
          _this.getSample();
        }, 500);
      }
      querys.push(
        getAsspApiParams("SHOP_ID_", SHOP_ID_, "main", "EQUAL", "AND")
      );
      querys.push(
        getAsspApiParams("SAMPLE_STATUS_", "2", "main", "EQUAL", "AND")
      );
      querys.push(
        getAsspApiParams("CATEGORY_", "OP-CG0", "main", "EQUAL", "AND")
      );
      this.params.querys = querys;
      this.$store.dispatch("shopFlow/downListJson", this.params).then(res => {
        if (res.status === 200) {
          this.tableData = res.data.rows;
          this.tableData.push({});
          this.tableData.pop();
        }
      });
    },
    handleClose() {
      this.dialogTableVisible = false;
    },
    isSelected(lists) {
      let _this = this;
      _this.tableData.forEach(item => {
        lists.forEach((list, index) => {
          if (
            list.contractNo === item.contractNo &&
            list.sampleName === item.sampleName
          ) {
            lists.splice(index, 1);
          }
        });
      });
      return lists;
    },
    downSample(row) {
      let text =
        row.sampleStatus === "已上架" ? (text = "是否下架？") : "是否取消下架?";
      this.$confirm(text, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        row.sampleStatus === "已上架"
          ? (row.sampleStatus = "待下架")
          : (row.sampleStatus = "已上架");
      });
    },
    tableIsSelect(row) {
      return !this.tableData.some(val => val.id === row.id);
    },
    createTimeSort() {
      let thisTimehandle = this.selectedUpLists.concat(
        this.replaceNewSampleLists
      );
      let arr = [];
      if (thisTimehandle.length > 0) {
        thisTimehandle.forEach(item => {
          arr.push(item.createTime.replace(/\//g, "-"));
        });
        arr.sort(function(a, b) {
          return new Date(b).getTime() - new Date(a).getTime();
        });
        let lastTime = arr[0];
        let firstTime = arr.pop();
        localStorage.setItem("firstTime", firstTime);
        localStorage.setItem("lastTime", lastTime);
      } else {
        localStorage.setItem("firstTime", "");
        localStorage.setItem("lastTime", "");
      }
    }
  }
};
</script>
<style scoped>
.pagination {
  text-align: right;
  margin-top: 15px;
}
.dialogFooter {
  text-align: right;
}
.selectSampleButton {
  margin-bottom: 15px;
}
.dialogButton {
  margin-right: 15px;
}
</style>
