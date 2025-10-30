<template>
  <el-container>
    <el-header>
      <el-form :inline="true" :model="formParams">
        <el-form-item label="事业线">
          <el-select
            v-model="formParams.belongMarketClassify"
            placeholder="请选择事业线"
            @change="changeClassify"
            clearable
          >
            <el-option
              v-for="item in classifyList"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchList">
            搜索
          </el-button>
          <el-button
            type="primary"
            @click="addParamsLibrary"
            icon="el-icon-plus"
            >添加</el-button
          >
          <!--          <el-button-->
          <!--            :disabled="Boolean(!deleteIdArr.length)"-->
          <!--            type="primary"-->
          <!--            @click="handleDelete"-->
          <!--            icon="el-icon-delete"-->
          <!--            >删除</el-button-->
          <!--          >-->
        </el-form-item>
      </el-form>
    </el-header>
    <el-main>
      <el-table
        :data="tableData"
        border
        height="100%"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <!--        <el-table-column type="selection" width="50"> </el-table-column>-->
        <el-table-column type="index" width="50" label="序号">
        </el-table-column>
        <el-table-column prop="belongMarketClassifyName" label="所属事业部">
        </el-table-column>
        <el-table-column prop="belongMarketClassify" label="事业部标识">
        </el-table-column>
        <el-table-column prop="infoType" label="类型">
          <template slot-scope="scope">
            <span>{{ infoTypeDic[scope.row.infoType] }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="lastUpdator" label="更新人"> </el-table-column>
        <el-table-column prop="lastUpdateDt" label="更新时间">
          <template slot-scope="scope">
            <span>{{
              scope.row.lastUpdateDt | dateformat("yyyy-MM-dd HH:mm:ss")
            }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="creator" label="创建人"> </el-table-column>
        <el-table-column prop="createDt" label="创建时间">
          <template slot-scope="scope">
            <span>{{
              scope.row.createDt | dateformat("yyyy-MM-dd HH:mm:ss")
            }}</span>
          </template>
        </el-table-column>
        <el-table-column fixed="right" label="操作" width="100">
          <template slot-scope="scope">
            <el-button @click="handleEdit(scope.row)" type="text" size="small"
              >编辑</el-button
            >
            <el-button
              @click="handleDeleteItem(scope.row)"
              type="text"
              size="small"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-main>
    <el-footer style="text-align: right">
      <el-pagination
        :page-sizes="[20, 50, 100, 200]"
        :page-size="formParams.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      >
      </el-pagination>
    </el-footer>
    <el-dialog
      title="添加信息关系"
      :visible.sync="addParamsDialog"
      width="500px"
    >
      <el-form
        ref="addParamsForm"
        :model="addParamsForm"
        :rules="addParamsFormRules"
        label-width="120px"
      >
        <el-form-item label="所属事业部" prop="belongMarketClassifyName">
          <el-select
            v-model="addParamsForm.belongMarketClassifyName"
            placeholder="请选择事业线"
            @change="changeParamsClassify"
            clearable
          >
            <el-option
              v-for="item in classifyList"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="事业部标识">
          <el-input
            style="width: 215px"
            readonly="readonly"
            v-model="addParamsForm.belongMarketClassify"
          ></el-input>
        </el-form-item>
        <el-form-item label="类型" prop="infoType">
          <el-select
            v-model="addParamsForm.infoType"
            placeholder="请选择活动类型"
            clearable
          >
            <el-option
              v-for="item in infoTypeList"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="toAddParams">
            确定
          </el-button>
          <el-button type="primary" @click="addParamsDialog = false"
            >取消</el-button
          >
        </el-form-item>
      </el-form>
    </el-dialog>
  </el-container>
</template>

<script>
import req from "@/request.js";
import uc from "@/api/uc.js";
export default {
  name: "paramsLibrary",
  data() {
    return {
      formParams: {
        belongMarketClassify: "",
        pageNo: 1,
        pageSize: 20
      },
      tableData: [],
      total: 0,
      addParamsDialog: false,
      addParamsForm: {
        id: "",
        belongMarketClassify: "",
        belongMarketClassifyName: "",
        infoType: ""
      },
      addParamsFormRules: {
        belongMarketClassifyName: [
          { required: true, message: "请选择所属事业部", trigger: "blur" }
        ],
        infoType: [{ required: true, message: "请选择类型", trigger: "blur" }]
      },
      classifyList: [],
      infoTypeList: [
        { label: "函告", value: "NOTIFY" },
        { label: "业绩数据表", value: "REPORT" }
      ],
      infoTypeDic: {
        NOTIFY: "函告",
        REPORT: "业绩数据表"
      },
      deleteIdArr: []
    };
  },
  mounted() {
    this.getClassifyList();
    this.initData();
  },
  methods: {
    initData() {
      this.formParams.pageNo = 1;
      this.searchList();
    },
    searchList() {
      req
        .post("${infoFeedback}/info/rela/pageFindByCriteria", this.formParams)
        .then(res => {
          if (res.data.status) {
            this.tableData = res.data.data.records;
            this.total = res.data.data.total;
          }
        });
    },
    addParamsLibrary() {
      for (let key in this.addParamsForm) {
        this.addParamsForm[key] = "";
      }
      this.addParamsDialog = true;
    },
    getClassifyList() {
      uc.getUcDicts({
        dictTypeList: ["ROOT_market_classify", "ROOT_ASSP_business_line_department"]
      }).then(res => {
        this.classifyList = res.data.ROOT_market_classify.map(item => {
          return {
            value: item.value,
            label: item.label
          };
        });
        this.classifyList = this.classifyList.concat(
          res.data.ROOT_ASSP_business_line_department.map(item => {
            return {
              value: item.label,
              label: item.description
            };
          })
        );
      });
    },
    changeClassify(data) {
      const currentClassify = this.classifyList.find(x => x.value === data);
      this.addParamsForm.belongMarketClassify = currentClassify.value;
      this.addParamsForm.belongMarketClassifyName = currentClassify.label;
    },
    changeParamsClassify(data) {
      const currentClassify = this.classifyList.find(x => x.value === data);
      this.addParamsForm.belongMarketClassify = currentClassify.value;
      this.addParamsForm.belongMarketClassifyName = currentClassify.label;
    },
    toAddParams() {
      this.$refs["addParamsForm"].validate(valid => {
        if (valid) {
          let ajaxUrl = "${infoFeedback}/info/rela/create";
          if (this.addParamsForm.id) {
            ajaxUrl = "${infoFeedback}/info/rela/modify";
          }
          req.post(ajaxUrl, this.addParamsForm).then(res => {
            if (res.data.status) {
              this.addParamsDialog = false;
              this.$message.success("保存成功");
              this.initData();
            }
          });
        }
      });
    },
    handleDelete() {
      this.$confirm("是否删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        req
          .post("${infoFeedback}/activityInstanceWorkflowRela/delete", {
            idList: this.deleteIdArr
          })
          .then(res => {
            if (res.data.status) {
              this.$message("删除成功!");
              this.initData();
            }
          });
      });
    },
    handleSelectionChange(val) {
      this.deleteIdArr = [];
      if (val.length) {
        val.forEach(item => {
          this.deleteIdArr.push(item.id);
        });
      }
    },
    handleEdit(row) {
      for (let key in this.addParamsForm) {
        this.addParamsForm[key] = row[key];
      }
      this.addParamsDialog = true;
    },
    handleDeleteItem(row) {
      this.$confirm("是否删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        req.post("${infoFeedback}/info/rela/delete?id=" + row.id).then(res => {
          if (res.data.status) {
            this.$message.success("删除成功!");
            this.initData();
          }
        });
      });
    }
  }
};
</script>

<style scoped></style>
