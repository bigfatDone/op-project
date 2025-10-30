<template>
  <div class="statisticsList">
    <el-form ref="form" :model="form" :inline="true">
      <el-form-item label="申请事业部">
        <el-select
          v-model="form.orgBelongMarketClassify"
          placeholder="请选择"
          value-key="name"
        >
          <el-option
            v-for="item in classifyList"
            :key="item.name"
            :label="item.name"
            :value="item"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="申请类型">
        <el-select v-model="form.applyType" placeholder="请选择">
          <el-option
            v-for="item in applyTypeList"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="人员类别">
        <el-select v-model="form.category" placeholder="请选择">
          <el-option
            v-for="item in categoryList"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="展厅区域">
        <el-select
          v-model="form.exhibitionHallArea"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="item in exhibitionHallAreaList"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="参观时间">
        <el-date-picker
          v-model="form.applyTime"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="['00:00:00', '23:59:59']"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-input
          clearable
          style="width: 300px"
          v-model="form.searchKey"
          placeholder=" 输入展厅使用人/申请人等关键词"
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="searchList">查询</el-button>
        <el-button
          v-if="hasPermission('showroomPersonnelDetailsExport')"
          type="primary"
          @click="exportList"
          >导出</el-button
        >
      </el-form-item>
    </el-form>
    <el-table
      ref="tableData"
      :data="tableData.list"
      :height="tableDataHeight()"
      border
    >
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
          <div v-if="item.prop === 'instStatus'">
            {{ statusMap[scope.row[item.prop]] }}
          </div>
          <div v-else-if="item.prop === 'operate'">
            <el-button type="text" size="small" @click="handleFlow(scope.row)"
              >查看</el-button
            >
          </div>
          <div v-else-if="item.prop === 'index'">{{ scope.$index + 1 }}</div>
          <div
            v-else-if="['benefitCost', 'marketBearCost'].includes(item.prop)"
          >
            {{ scope.row[item.prop] ? scope.row[item.prop].toFixed(2) : "" }}
          </div>
          <div v-else>{{ scope.row[item.prop] }}</div>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      class="tablePagination"
      @size-change="tabSizeChange"
      @current-change="tabCurrentChange"
      :current-page="form.pageBean.page"
      :page-sizes="[10, 20, 50, 100, 200, 300]"
      :page-size="form.pageBean.pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="tableData.total"
    >
    </el-pagination>
  </div>
</template>

<script>
import { mapState } from "vuex";
import allClassifyList from "./allClassifyList.js";
import Permission from "@/mixins/permission.js";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
export default {
  name: "statisticsList",
  mixins: [Permission],
  data() {
    return {
      form: {
        orgBelongMarketClassify: "",
        classifyList: [],
        processKey: "",
        category: "",
        exhibitionHallArea: "",
        applyTime: "",
        applyEndDate: "",
        applyStartDate: "",
        searchKey: "",
        pageBean: {
          page: 1,
          pageSize: 10,
          showTotal: true
        }
      },
      formParams: {},
      exportParams: {},
      allClassifyList: [],
      classifyList: [],
      applyTypeList: [
        {
          label: "展厅参观申请单",
          value: "1"
        },
        {
          label: "团购使用展厅申请单",
          value: "2"
        }
      ],
      categoryList: [
        {
          label: "外部员工",
          value: "外部员工"
        },
        {
          label: "内部员工",
          value: "内部员工"
        }
      ],
      exhibitionHallAreaList: [
        {
          label: "全部",
          value: ""
        },
        {
          label: "北区展厅",
          value: "北区展厅"
        },
        {
          label: "总部展厅",
          value: "总部展厅"
        }
      ],
      statusMap: {
        draft: "草稿",
        back: "驳回",
        end: "结束",
        running: "运行中",
        manualend: "人工结束",
        revokeToStart: "驳回发起人"
      },
      tableData: {
        list: [],
        total: 0
      },
      tableKeyList: [],
      externalTableKeyList: [
        { prop: "index", label: "序号", type: "index", width: "50" },
        { prop: "orgBelongClassifyName", label: "申请事业部", width: "100" },
        { prop: "orgNo", label: "商场组织编码", width: "100" },
        { prop: "orgName", label: "商场名称", width: "100" },
        { prop: "applyType", label: "申请类型", width: "120" },
        { prop: "exhibitionHall", label: "展厅", width: "100" },
        { prop: "deptName", label: "申请部门", width: "160" },
        { prop: "applicantName", label: "申请人", width: "100" },
        { prop: "category", label: "人员类别", width: "100" },
        { prop: "companyName", label: "公司", width: "100" },
        { prop: "name", label: "展厅使用人", width: "100" },
        { prop: "idNo", label: "身份证号码", width: "180" },
        { prop: "phone", label: "手机号", width: "120" },
        { prop: "accompaniedName", label: "陪同负责人", width: "100" },
        { prop: "accompaniedPhone", label: "联系电话", width: "120" },
        { prop: "startDate", label: "参观开始时间", width: "160" },
        { prop: "endDate", label: "参观结束时间", width: "160" },
        { prop: "operate", label: "操作", width: "", fixed: "right" }
      ],
      internalTableKeyList: [
        { prop: "index", label: "序号", type: "index", width: "50" },
        { prop: "orgBelongClassifyName", label: "申请事业部", width: "100" },
        { prop: "orgNo", label: "商场组织编码", width: "100" },
        { prop: "orgName", label: "商场名称", width: "100" },
        { prop: "applyType", label: "申请类型", width: "120" },
        { prop: "exhibitionHall", label: "展厅", width: "100" },
        { prop: "deptName", label: "申请部门", width: "160" },
        { prop: "applicantName", label: "申请人", width: "100" },
        { prop: "category", label: "人员类别", width: "100" },
        { prop: "department", label: "部门", width: "160" },
        { prop: "userName", label: "展厅使用人", width: "100" },
        { prop: "account", label: "工号", width: "100" },
        { prop: "phone", label: "手机号", width: "120" },
        { prop: "accompaniedName", label: "陪同负责人", width: "100" },
        { prop: "accompaniedPhone", label: "联系电话", width: "120" },
        { prop: "startDate", label: "参观开始时间", width: "160" },
        { prop: "endDate", label: "参观结束时间", width: "160" },
        { prop: "operate", label: "操作", width: "", fixed: "right" }
      ]
    };
  },
  computed: mapState({
    role: state => state.login.currentUser.authorities || {}
  }),
  created() {
    this.initData();
  },
  methods: {
    tableDataHeight() {
      if (this.$refs.tableData) {
        const topHeight = this.$refs.tableData.$el.offsetTop;
        return `calc(100vh - ${topHeight}px - 60px)`;
      }
    },
    async initData() {
      await this.getClassifyList();
      await this.getListData();
    },
    async getUserClassifyList() {
      return new Promise(resolve => {
        this.$http
          .get(
            window.context.portal +
              `/assp/ucenterController/v1/getUserBelongClassify`
          )
          .then(res => {
            if (res.status) {
              this.classifyList = [];
              if (res.data && res.data.data && res.data.data.length) {
                res.data.data.forEach(item => {
                  this.allClassifyList.forEach(it => {
                    if (it.code === item) {
                      this.classifyList.push(it);
                    }
                  });
                });
              }
              let allClassifyList = [];
              this.classifyList.forEach(item => {
                allClassifyList.push(item.code);
              });
              // this.classifyList.unshift({name: "全部", code: allClassifyList.join(",")});
              resolve(true);
            }
          });
      });
    },
    getAllClassifyDic() {
      return new Promise(resolve => {
        let allClassifyList = [{ name: "全部", code: "" }];
        let allClassify = [];
        let { ROOT_market_classify, getTreeDictData } = useDictData([
          "ROOT_market_classify"
        ]);
        getTreeDictData("ROOT_market_classify").then(res => {
          ROOT_market_classify.value.forEach(item => {
            allClassify.push(item.value);
          });
          allClassifyList[0].code = allClassify.join(",");
          this.allClassifyList = allClassifyList;
          ROOT_market_classify.value.forEach(item => {
            allClassifyList.push({ name: item.label, code: item.value });
          });
          resolve(true);
        });
      });
    },
    async getClassifyList() {
      await this.getAllClassifyDic();
      if (
        this.role.some(val => val.authority === "asspAdmin") ||
        this.role.some(val => val.authority === "asspGroupAdmin") ||
        this.role.some(val => val.authority === "asspSysAdmin") ||
        this.role.some(val => val.authority === "asspShowroomAdmin")
      ) {
        this.classifyList = this.allClassifyList;
      } else if (
        this.role.some(val => val.authority === "asspDepartmentAdmin") ||
        this.role.some(val => val.authority === "marketClassifyManager")
      ) {
        await this.getUserClassifyList();
      }
      this.classifyList = allClassifyList.formatClassifyList(this.classifyList);
      if (this.classifyList.length) {
        this.form.orgBelongMarketClassify = this.classifyList[0];
      }
      this.form.applyType = this.applyTypeList[0].value;
      this.form.category = this.categoryList[0].value;
      this.changeTableKeyList(this.form.category);
    },
    changeTableKeyList(category) {
      if (category === "外部员工") {
        this.tableKeyList = this.externalTableKeyList;
      } else {
        this.tableKeyList = this.internalTableKeyList;
      }
    },
    resetFormParams() {
      for (let key in this.form) {
        if (key !== "pageBean") {
          this.form[key] = "";
        }
      }
    },
    getListData() {
      this.changeTableKeyList(this.form.category);
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      if (this.form.applyTime) {
        this.form.applyStartDate = this.form.applyTime[0];
        this.form.applyEndDate = this.form.applyTime[1];
      } else {
        this.form.applyStartDate = "";
        this.form.applyEndDate = "";
      }
      this.form.classifyList = [];
      if (
        this.form.orgBelongMarketClassify.code &&
        this.form.orgBelongMarketClassify.code.includes(",")
      ) {
        this.form.classifyList = this.form.orgBelongMarketClassify.code.split(
          ","
        );
      } else if (this.form.orgBelongMarketClassify.code) {
        this.form.classifyList.push(this.form.orgBelongMarketClassify.code);
      } else {
        this.form.classifyList = [];
      }
      this.formParams = Object.assign({}, this.form);
      delete this.formParams.orgBelongMarketClassify;
      if (!this.formParams.classifyList.length) {
        loading.close();
        return;
      }
      const personnelMap = {
        外部员工: "showroomExternalPersonalDetails",
        内部员工: "showroomInternalPersonalDetails"
      };
      this.$store
        .dispatch("showroom/actionShowroom", {
          data: this.formParams,
          ajaxName: personnelMap[this.form.category]
        })
        .then(res => {
          loading.close();
          if (res.status === 200) {
            this.tableData.list = res.data.data.rows;
            this.tableData.total = res.data.data.total;
            this.$nextTick(() => {
              this.$refs.tableData.doLayout();
            });
          }
        });
    },
    tabCurrentChange(val) {
      this.form.pageBean.page = val;
      this.getListData();
    },
    tabSizeChange(val) {
      this.form.pageBean.page = 1;
      this.form.pageBean.pageSize = val;
      this.getListData();
    },
    searchList() {
      this.form.pageBean.page = 1;
      this.getListData();
    },
    exportList() {
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      const ajaxNameMap = {
        外部员工: "showroomExternalPersonalDetailsExport",
        内部员工: "showroomInternalPersonalDetailsExport"
      };
      this.$store
        .dispatch("showroom/actionShowroom", {
          data: this.formParams,
          ajaxName: ajaxNameMap[this.form.category]
        })
        .then(res => {
          loading.close();
          if (res.status === 200) {
            //兼容IE11
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(
                res.data,
                "展厅统计报表-导出列表.xlsx"
              );
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = "展厅统计报表-导出列表.xlsx";
              eleLink.style.display = "none";
              eleLink.href = URL.createObjectURL(res.data);
              document.body.appendChild(eleLink);
              eleLink.click();
              document.body.removeChild(eleLink);
            }
          }
        });
    },
    handleFlow(row) {
      this.$router.push("/inst/" + row.instId + "/request");
    }
  }
};
</script>

<style scoped>
.tablePagination {
  text-align: right;
}
</style>
