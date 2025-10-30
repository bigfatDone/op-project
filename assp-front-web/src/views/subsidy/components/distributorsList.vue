<template>
  <div v-loading="loading">
    <el-row :gutter="10" style="margin-bottom: 10px;">
      <el-col :span="4">
        <el-select
          v-model="searchParams.classifyCode"
          placeholder="请选择事业部"
          :clearable="classifyLists.length > 1"
        >
          <el-option
            v-for="item in classifyLists"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="4" v-if="!isEmbed">
        <el-input
          v-model="searchParams.orgKeyword"
          clearable
          placeholder="请输入商场编码/商场名称"
        ></el-input>
      </el-col>
      <el-col :span="4">
        <el-input
          v-model="searchParams.distributorKeyword"
          clearable
          placeholder="请输入分销商号码/分销商名称"
        ></el-input>
      </el-col>
      <el-col :span="4">
        <el-select
          v-model="searchParams.deleted"
          placeholder="全部"
          style="width: 100%;"
          clearable
        >
          <el-option
            v-for="item in statusList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="8">
        <el-button type="primary" @click="search(true)" icon="el-icon-search"
          >搜索</el-button
        >
        <el-button type="primary" size="small" @click="handleAdd" v-if="activityId"
          >新增</el-button
        >
        <el-button type="primary" size="small" @click="handleImport" v-if="activityId"
          >导入</el-button
        >
        <el-button type="primary" size="small" @click="downloadTemplate" v-if="activityId"
          >下载导入模版</el-button
        >
        <input
          type="file"
          accept="xlsx/xls"
          name="file"
          v-show="false"
          ref="fileToUpload"
          @change="fileSelected"
        />
      </el-col>
    </el-row>
    <div>
      <template>
        <op-table :data="tableData" table-id="distributorsList" route-name-id>
          <op-column
            v-for="column in tableHeader"
            :key="column.prop"
            :type="column.type"
            :width="column.width"
            :label="column.label"
            :template="column.template"
            :tooltip-template="column.tooltipTemplate"
            :prop="column.prop"
            :fixed="column.fixed"
            :show-tooltip="column.showTooltip"
          >
          </op-column>
          <op-column
            label="操作"
            width="100"
            fixed="right"
            init-displayed-column
          >
            <template slot-scope="scope">
              <el-button
                type="text"
                @click="deleted(scope.row)"
                v-if="scope.row.deleted == 0"
                >删除</el-button
              >
            </template>
          </op-column>
        </op-table>
      </template>

      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <add-distributor
      ref="addDistributor"
      :isEmbed="isEmbed"
      @handleDataEmit="handleDataEmit"
    ></add-distributor>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted, getCurrentInstance } from "vue-demi";
import { Message, MessageBox } from "element-ui";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import subsidyMarketing from "@/api/subsidyMarketing";
import addDistributor from "./addDistributor.vue";
import { saveAs } from "file-saver";
import useUserInfo from "@/hooks/useUserInfo";
import { classifySort } from "@/helper/constant";
import subsidyMixin from "../subsidyMixin";

export default defineComponent({
  components: { addDistributor },
  mixins: [subsidyMixin],
  props: {
    activityId: {
      type: String,
      default: ""
    },
    activityName: {
      type: String,
      default: ""
    },
    isEmbed: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const router = useRouter();
    const route = useRoute();
    const vm = getCurrentInstance();
    const { orgNo } = useUserInfo();
    const statusList = ref([
      { label: "全部", value: "" },
      { label: "已删除", value: 1 },
      { label: "未删除", value: 0 }
    ]);
    const classifyLists = ref([]);
    // 搜索参数
    const searchParams = ref({
      classifyCode: "",
      orgKeyword: "",
      distributorKeyword: "",
      deleted: ""
    });

    const pageParams = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    });
    const addDistributor = ref(null);
    const fileToUpload = ref(null);
    const loading = ref(false);
    const tableData = ref([]);
    const tableHeader = ref([
      {
        label: "活动名称",
        prop: "activityName",
        width: "200"
      },
      {
        label: "分销商号码",
        prop: "distributorNumber"
      },
      {
        label: "分销商名称",
        prop: "distributorName"
      },
      {
        label: "是否已删除",
        prop: "deleted",
        template: (h, props) => {
          let peek = statusList.value.find(i => i.value === props.row.deleted);
          if (peek) {
            return peek.label;
          } else {
            return "";
          }
        }
      },
      {
        label: "商场编码",
        prop: "orgNo"
      },
      {
        label: "商场名称",
        prop: "orgName"
      },
      {
        label: "提交人",
        prop: "creator"
      },
      {
        label: "提交时间",
        prop: "createDt",
        width: 160,
        type: "date"
      },
      {
        label: "删除人",
        prop: "deleter"
      },
      {
        label: "删除时间",
        prop: "deleteDt",
        width: 160,
        type: "date"
      }
    ]);

    // 搜索
    async function search(status) {
      if (status) pageParams.value.pageNo = 1;
      const params = {
        ...searchParams.value,
        ...pageParams.value,
        orderDescs: [
          {
            col: "create_dt",
            desc: true
          }
      ]
      };
      if (props.activityId) {
        params.activityId = props.activityId;
      }
      if (props.isEmbed && !params.classifyCode) {
        params.classifyCodeList = classifyLists.value.map(item => item.value);
        delete params.classifyCode;
      } else if (params.classifyCode) {
        delete params.classifyCodeList;
      }
      delete params.total;
      loading.value = true;
      const res = await subsidyMarketing.getDistributorsList(params);
      loading.value = false;
      if (res.data.status) {
        tableData.value = res.data.data.records;
        pageParams.value.total = res.data.data.total;
      }
    }
    function downloadTemplate() {
      const sUrl = `${window.location.origin}/excel/${
        props.isEmbed ? "商场" : "集团"
      }分销号码导入模板.xlsx`;
      saveAs(sUrl, "分销号码导入模板.xlsx");
    }
    function handleImport() {
      fileToUpload.value.value = "";
      fileToUpload.value.click();
    }
    function fileSelected() {
      let file = fileToUpload.value.files[0];
      let array = file.name.split(".");
      let ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        Message.error("请上传xlsx或xls文件");
        return;
      }
      const formData = new FormData();
      formData.append("file", file);
      loading.value = true;
      subsidyMarketing
        .importDistributors(formData, props.activityId)
        .then(res => {
          if (res.data.status) {
            Message.success("导入成功");
            search(true);
          }
        })
        .finally(() => {
          loading.value = false;
        });
    }
    async function handleAdd() {
      addDistributor.value.showDialog();
    }
    async function handleDataEmit(form) {
      const formData = {
        ...form,
        activityId: props.activityId,
        activityName: props.activityName
      };
      loading.value = true;
      const res = await subsidyMarketing.creatDistributors(formData);
      loading.value = false;
      if (res.data.status) {
        Message.success("新增成功");
        search(true);
      }
    }

    async function deleted(row) {
      MessageBox.confirm(
        `是否删除${row.distributorName}  ${row.distributorNumber}，删除后不可恢复`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      ).then(async () => {
        loading.value = true;
        const res = await subsidyMarketing.deleteDistributors([row.id]);
        loading.value = false;
        if (res.data.status) {
          Message.success("删除成功");
          search();
        }
      });
    }
    // 获取维护关系
    async function maintainRelationship(type) {
      var _this = vm.proxy;
      let res = await _this.$store.dispatch(
        "subsidyMarketing/shopFlowSelectListJson",
        {}
      );
      if (res.status === 200) {
        let classifyList = [];
        if (!type) {
          _this.relationshipLists = res.data.value;
          classifyList = res.data.value.map(item => {
            return {
              value: item.businessOnlineId,
              label: _this.transLateClassify(item)
            };
          });
          classifyList = reduceFn(classifyList);
          classifyList = classifyList.sort((a, b) => {
            let aIndex = classifySort.findIndex(x => x === a.value);
            let bIndex = classifySort.findIndex(x => x === b.value);
            aIndex = aIndex > -1 ? aIndex : 100;
            bIndex = bIndex > -1 ? bIndex : 100;
            return aIndex - bIndex;
          });

          classifyLists.value = classifyList.filter(item => item.value !== "OP-WY0");
        }
        // 按事业部过滤数据权限
        const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
        let allBelongClassify = userInfo.allBelongClassify;
        if (
          !userInfo.authorities.some(
            val =>
              val.authority === "asspAdmin" ||
              val.authority === "asspSysAdmin" ||
              val.authority === "asspGroupAdmin"
          )
        ) {
          // 将欧伯尼事业部转化成木门
          if (allBelongClassify.indexOf("OP-MM0") < 0) {
            let index = allBelongClassify.findIndex(x => x === "OP-OBN0");
            if (index > -1) {
              allBelongClassify.splice(index, 1, "OP-MM0");
            }
          }
          let allClassifyLists = classifyLists.value;
          let belonClassify = [];
          allBelongClassify.forEach(item => {
            belonClassify = [
              ...allClassifyLists.filter(val => val.value === item)
            ].concat(belonClassify);
          });
          classifyLists.value = belonClassify.filter(item => item.value !== "OP-WY0");
        }
        if (classifyLists.value.length === 1) {
          searchParams.value.classifyCode = classifyLists.value[0].value;
        }
      }
      // 数组对象去重
      function reduceFn(params) {
        var result = [];
        var obj = {};
        for (var i = 0; i < params.length; i++) {
          if (!obj[params[i].value]) {
            result.push(params[i]);
            obj[params[i].value] = true;
          }
        }
        return result;
      }
    }
    onMounted(async () => {
      if (props.isEmbed) searchParams.value.orgKeyword = orgNo.value;
      await maintainRelationship();
      search();
    });
    return {
      loading,
      searchParams,
      pageParams,
      statusList,
      tableHeader,
      tableData,
      addDistributor,
      fileToUpload,
      route,
      classifyLists,

      fileSelected,
      handleImport,
      downloadTemplate,
      handleAdd,
      handleDataEmit,
      deleted,
      search,
      maintainRelationship
    };
  }
});
</script>
