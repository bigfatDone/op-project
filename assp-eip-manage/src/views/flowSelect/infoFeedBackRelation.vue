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
        <el-form-item label="活动类型">
          <el-select
            v-model="formParams.activityType"
            placeholder="请选择活动类型"
            clearable
          >
            <el-option
              v-for="item in activityTypeList"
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
          <el-button
            :disabled="Boolean(!deleteIdArr.length)"
            type="primary"
            @click="handleDelete"
            icon="el-icon-delete"
            >删除</el-button
          >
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
        <el-table-column type="selection" width="50"> </el-table-column>
        <el-table-column type="index" width="50"> </el-table-column>
        <el-table-column prop="name" label="流程名称"> </el-table-column>
        <el-table-column prop="belongMarketClassifyName" label="所属事业部">
        </el-table-column>
        <el-table-column prop="belongMarketClassify" label="事业部标识">
        </el-table-column>
        <el-table-column prop="activityTypeName" label="活动类型">
        </el-table-column>
        <el-table-column prop="flowKey" label="流程KEY"> </el-table-column>
        <el-table-column prop="formKey" label="表单KEY"> </el-table-column>
        <el-table-column prop="modelAlias" label="数据建模别名">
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
      title="添加信息反馈活动关系"
      :visible.sync="addParamsDialog"
      width="50%"
    >
      <el-form
        ref="addParamsForm"
        :model="addParamsForm"
        :rules="addParamsFormRules"
        label-width="120px"
      >
        <el-form-item label="流程名称" prop="name">
          <el-input v-model="addParamsForm.name"></el-input>
        </el-form-item>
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
            readonly="readonly"
            v-model="addParamsForm.belongMarketClassify"
          ></el-input>
        </el-form-item>
        <el-form-item label="活动类型" prop="activityType">
          <el-select
            v-model="addParamsForm.activityType"
            placeholder="请选择活动类型"
            clearable
          >
            <el-option
              v-for="item in activityTypeList"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="流程KEY" prop="flowKey">
          <el-input v-model="addParamsForm.flowKey"></el-input>
        </el-form-item>
        <el-form-item label="表单KEY" prop="formKey">
          <el-input v-model="addParamsForm.formKey"></el-input>
        </el-form-item>
        <el-form-item label="数据建模别名" prop="modelAlias">
          <el-input v-model="addParamsForm.modelAlias"></el-input>
        </el-form-item>
        <el-form-item label="扩展属性">
          <el-input type="textarea" v-model="addParamsForm.extProp"></el-input>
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
        activityType: "",
        pageNo: 1,
        pageSize: 20
      },
      tableData: [],
      total: 0,
      addParamsDialog: false,
      addParamsForm: {
        id: "",
        name: "",
        belongMarketClassify: "",
        belongMarketClassifyName: "",
        activityType: "",
        flowKey: "",
        formKey: "",
        modelAlias: "",
        extProp: ""
      },
      addParamsFormRules: {
        name: [{ required: true, message: "请输入流程名称", trigger: "blur" }],
        belongMarketClassifyName: [
          { required: true, message: "请选择所属事业部", trigger: "blur" }
        ],
        activityType: [
          { required: true, message: "请选择活动类型", trigger: "blur" }
        ],
        flowKey: [
          { required: true, message: "请输入流程KEY", trigger: "blur" }
        ],
        formKey: [
          { required: true, message: "请输入表单KEY", trigger: "blur" }
        ],
        modelAlias: [
          { required: true, message: "请输入数据建模别名", trigger: "blur" }
        ]
      },
      classifyList: [],
      activityTypeList: [{ label: "征订", value: 1 }],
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
        .post(
          "${infoFeedback}/activityInstanceWorkflowRela/page",
          this.formParams
        )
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
      uc.getMarketClassify({
        dictType: "ROOT_market_classify"
      }).then(res => {
        this.classifyList = res.data.ROOT_market_classify.map(item => {
          return {
            value: item.value,
            label: item.label
          };
        });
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
    },
    toAddParams() {
      this.$refs["addParamsForm"].validate(valid => {
        if (valid) {
          let ajaxUrl = "${infoFeedback}/activityInstanceWorkflowRela/create";
          if (this.addParamsForm.id) {
            ajaxUrl = "${infoFeedback}/activityInstanceWorkflowRela/update";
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
    }
  }
};
</script>

<style scoped></style>
