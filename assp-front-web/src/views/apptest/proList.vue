<template>
  <div class="apptest">
    <el-container>
      <el-header><div class="title">应用表单测试demo</div></el-header>
      <el-main>
        <el-form inline ref="form" :model="form" label-width="80px">
          <el-form-item label="应用">
            <el-select v-model="form.appconfig" placeholder="请选择应用" clearable  @change="getTagList">
              <el-option v-for="item in appconfigList" :key="item.id" :label="item.appName" :value="item.id"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="标签">
            <el-select v-model="form.tag" placeholder="请选择标签" clearable  @change="getTagConfig">
              <el-option v-for="item in tagList" :key="item.id" :label="item.statusName" :value="item.id"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="onSubmit(1)">生成表单</el-button>
            <el-button type="primary" @click="onSubmit(2)">纯表单详情</el-button>
            <el-button type="primary" @click="onSubmit(3)">新权限详情表单</el-button>
          </el-form-item>
        </el-form>
        <appForm ref="appForm" @getDataId="getDataId" :appId="appConfig.appId" :statusId="appConfig.statusId" :dataId="appConfig.dataId" :formKey="appConfig.formKey" :version="appConfig.version" :viewDetail="appConfig.viewDetail"></appForm>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import appForm from "@/components/appConfig/appForm.vue";
export default {
  name: "apptest",
  components: {
    appForm
  },
  data() {
    return {
      form: {
        appconfig: '',
        tag: '',
      },
      appconfigList: [],
      tagList: [],
      appConfig: {
        appId: "",
        statusId: "",
        dataId: "",
        formKey: "",
        version: "",
        viewDetail: false
      },
    };
  },
  mounted() {
    this.getAppconfigList();
  },
  methods: {
    getAppconfigList() {
      this.appconfigList = [];
      this.$http
        .post(
          window.context.portal +
          `/assp/commonFormAppRel/v1/listJson`, {
            querys: [
              {
                property: "isMain",
                value: "Y",
                group: "defaultQueryGroup",
                operation: "EQUAL",
                relation: "AND"
              }
            ]
          }
        )
        .then(res => {
          if (res.data.status) {
            this.appconfigList = res.data.data.rows;
          }
        });
    },
    getTagList(val) {
      this.appConfig.appId = val;
      this.appconfigList.forEach(item => {
        if (item.id === val) {
          this.appConfig.formKey = item.formKey;
        }
      });
      this.tagList = [];
      this.$http
        .get(
          window.context.portal +
          `/assp/commonFormAppStatus/v1/getJson?appId=` + val
        )
        .then(res => {
          if (res.data.status) {
            this.tagList = res.data.data.statusList;
          }
        });
    },
    getTagConfig(val) {
      this.appConfig.statusId = val;
    },
    getDataId(val) {
      this.appConfig.dataId = val;
    },
    async onSubmit(type) {
      if (type === 2) {
        this.appConfig.viewDetail = true;
      }
      this.$refs.appForm.showForm();
    }
  }
};
</script>

<style lang="scss" scoped>
.apptest {
  .title {
    font-size: 20px;
    text-align: center;
  }
}
</style>
<style>
.apptest .el-scrollbar__wrap {
  overflow-x: hidden;
}
</style>
