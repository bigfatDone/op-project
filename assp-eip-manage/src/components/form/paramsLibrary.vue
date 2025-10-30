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
        </el-form-item>
      </el-form>
    </el-header>
    <el-main>
      <el-table :data="tableData" border height="100%" style="width: 100%">
        <el-table-column type="index" width="50"> </el-table-column>
        <el-table-column prop="belongMarketClassify" label="所属事业部">
        </el-table-column>
        <el-table-column prop="belongMarketClassifyName" label="所属事业部名称">
        </el-table-column>
        <el-table-column prop="paramsName" label="参数名"> </el-table-column>
        <el-table-column prop="paramsCode" label="参数编码	"> </el-table-column>
        <el-table-column prop="creator" label="创建人名称"> </el-table-column>
        <el-table-column prop="createDt" label="创建时间	">
          <template slot-scope="scope">
            <span>{{
              scope.row.createDt | dateformat("yyyy-MM-dd HH:mm:ss")
            }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="lastUpdator" label="最后修改人名称">
        </el-table-column>
        <el-table-column prop="lastUpdateDt" label="最后修改时间	">
          <template slot-scope="scope">
            <span>{{
              scope.row.lastUpdateDt | dateformat("yyyy-MM-dd HH:mm:ss")
            }}</span>
          </template>
        </el-table-column>
        <el-table-column fixed="right" label="操作" width="100">
          <template slot-scope="scope">
            <el-button @click="handleDelete(scope.row)" type="text" size="small"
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
      title="添加参数库参数"
      :visible.sync="addParamsDialog"
      width="50%"
    >
      <el-form :model="addParamsForm" label-width="80px">
        <el-form-item label="事业线">
          <el-select
            v-model="addParamsForm.belongMarketClassify"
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
        <el-form-item label="参数名">
          <el-input v-model="addParamsForm.paramsName"></el-input>
        </el-form-item>
        <el-form-item label="参数编码">
          <el-input v-model="addParamsForm.paramsCode"></el-input>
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
        belongMarketClassify: "",
        belongMarketClassifyName: "",
        paramsName: "",
        paramsCode: ""
      },
      classifyList: []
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
        .post("${infoFeedback}/info/template/params/page", this.formParams)
        .then(res => {
          if (res.data.status) {
            this.tableData = res.data.data.records;
            this.total = res.data.data.total;
          }
        });
    },
    addParamsLibrary() {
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
      this.addParamsForm.belongMarketClassifyName = currentClassify.label;
    },
    toAddParams() {
      req
        .post("${infoFeedback}/info/template/params/create", this.addParamsForm)
        .then(res => {
          if (res.data.status) {
            this.addParamsDialog = false;
            this.$message.success("添加成功");
            this.initData();
          }
        });
    },
    handleDelete(row) {
      console.log(row);
    }
  }
};
</script>

<style scoped></style>
