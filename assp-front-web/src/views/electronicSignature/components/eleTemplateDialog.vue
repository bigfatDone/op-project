<template>
  <el-dialog
    title="选择电子签模板"
    :visible.sync="eleTemplateDialog"
    width="80%"
    v-loading="eleTemplateLoading"
    :append-to-body="true"
  >
    <el-form class="searchForm" ref="searchForm" :inline="true">
      <el-form-item label="更新时间">
        <el-date-picker
          value-format="timestamp"
          v-model="eleEleTemplateformParams.lastUpdateDt"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-input
          style="width: 300px"
          v-model="eleEleTemplateformParams.keyword"
          placeholder="请输入电子签模板ID/电子签模板名称关键字"
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="searchList">搜索</el-button>
      </el-form-item>
    </el-form>
    <op-table :data="tableData" :maxHeight="600">
      <op-column
        v-for="column in tableHeader"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :template="column.template"
        :min-width="column.minWidth"
        :label="column.name"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      >
        <template slot-scope="scope">
          <span>{{ scope.row[column.key] }}</span>
        </template>
      </op-column>
      <op-column fixed="right" label="操作" width="200">
        <template slot-scope="scope">
          <el-button type="text" @click="previewItem(scope.row, 'template')"
            >预览</el-button
          >
          <el-button type="text" @click="handleEleTemplate(scope.row)"
            >选择</el-button
          >
        </template>
      </op-column>
    </op-table>
    <el-pagination
      @size-change="searchList()"
      @current-change="searchList()"
      :current-page.sync="eleEleTemplateformParams.pageNo"
      :page-sizes="[10, 20, 50, 100, 200, 300]"
      :page-size.sync="eleEleTemplateformParams.pageSize"
      :total="total"
      layout="total, sizes, prev, pager, next, jumper"
      class="pagination"
    ></el-pagination>
    <span slot="footer" class="dialog-footer">
      <el-button @click="eleTemplateDialog = false">关 闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { defineComponent, getCurrentInstance, ref, computed } from "vue-demi";
import electronicSignature from "@/api/electronicSignature";
import electronicSignatureNew from "@/api/electronicSignatureNew";
import moment from "moment";
import projectMixins from "../mixins/index";
import { openFeishuLinkPage } from "@/helper/redirectToFeishu";

export default defineComponent({
  mixins: [projectMixins],
  props: {
    isNew: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const vm = getCurrentInstance();
    const eleTemplateLoading = ref(false);
    const eleTemplateDialog = ref(false);
    const eleEleTemplateformParams = ref({
      belongMarketClassify: "",
      type: "",
      status: "ACTIVATED",
      lastUpdateDt: "",
      lastUpdateDtStart: "",
      lastUpdateDtEnd: "",
      keyword: "",
      pageNo: 1,
      pageSize: 20,
      orderDescs: [
        {
          col: "last_update_dt",
          desc: true
        }
      ]
    });
    const tableData = ref([]);
    const total = ref(0);
    const copyTableHeader = [
      { name: "序号", width: 50, type: "index" },
      { name: "电子签模板ID", key: "businessKey", width: 150 },
      {
        name: "电子签模板名称",
        key: "name",
        width: 200,
        showTooltip: true
      },
      { name: "所属事业部", key: "belongMarketClassifyName", width: 150 },
      { name: "模板类型", key: "type", width: 100 },
      { name: "状态", key: "status", width: 100 },
      { name: "是否集团配置模板", key: "groupTempId", width: 140 },
      { name: "版本号", key: "version", width: 100 },
      {
        name: "更新时间",
        key: "lastUpdateDt",
        width: 140
      },
      {
        name: "更新人",
        key: "lastUpdator",
        width: 100
      },
      {
        name: "创建时间",
        key: "createDt",
        width: 140
      },
      {
        name: "创建人",
        key: "creator",
        width: 100
      }
    ];
    const tableHeader = computed(() => {
      if (props.isNew) {
        let newTableHeader = copyTableHeader.map(item => {
          if (item.name === "模板类型") {
            item.key = "businessType";
          }
          return item;
        });
        newTableHeader = newTableHeader.filter(item => item.key !== "groupTempId");
        return newTableHeader;
      }
      return copyTableHeader;
    });
    const openDialogObj = ref({});

    const openDialog = data => {
      openDialogObj.value = data;
      eleTemplateDialog.value = true;
      searchList();
    };
    const searchList = () => {
      if (!openDialogObj.value.belongMarketClassify) return;
      eleTemplateLoading.value = true;
      const ajaxParams = Object.assign({}, eleEleTemplateformParams.value);
      ajaxParams.belongMarketClassify =
        openDialogObj.value.belongMarketClassify;
      ajaxParams.type = openDialogObj.value.type;
      if (ajaxParams.lastUpdateDt) {
        ajaxParams.lastUpdateDtStart = ajaxParams.lastUpdateDt[0];
        ajaxParams.lastUpdateDtEnd =
          ajaxParams.lastUpdateDt[1] + 24 * 60 * 60 * 1000 - 1;
      }
      if (!ajaxParams.lastUpdateDtStart) {
        delete ajaxParams.lastUpdateDtStart;
      }
      if (!ajaxParams.lastUpdateDtEnd) {
        delete ajaxParams.lastUpdateDtEnd;
      }
      delete ajaxParams.lastUpdateDt;
      const ajaxFn = props.isNew ? electronicSignatureNew : electronicSignature;
      if (props.isNew) {
        ajaxParams.businessType = openDialogObj.value.type;
        ajaxParams.type = "PDF";
      }
      ajaxFn
        .getEleTemalateList(ajaxParams)
        .then(res => {
          if (res.status) {
            res.data.records.forEach(item => {
              item.createDt = moment(item.createDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
              item.lastUpdateDt = moment(item.lastUpdateDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
              item.type = vm.proxy.getListName(
                vm.proxy.templateTypeList,
                item.type,
                "value",
                "label"
              );
              item.status = vm.proxy.getListName(
                vm.proxy.statusList,
                item.status,
                "value",
                "label"
              );
              item.groupTempId = item.groupTempId ? "是" : "否";
              if (props.isNew) {
                item.businessType = vm.proxy.getListName(
                  vm.proxy.templateTypeList,
                  item.businessType,
                  "value",
                  "label"
                );
              }
            });
            tableData.value = res.data.records;
            total.value = res.data.total;
          }
        })
        .finally(() => {
          eleTemplateLoading.value = false;
        })
        .catch(() => {
          eleTemplateLoading.value = false;
        });
    };
    const previewItem = (row, type) => {
      eleTemplateLoading.value = true;
      let ajaxApi = props.isNew ? electronicSignatureNew : electronicSignature;
      let ajaxFn = "";
      let ajaxParams = {};
      if (type === "template") {
        ajaxFn = "previewEleTemalateItem";
        ajaxParams = {
          content: row.content,
          params: row.params,
          seals: row.seals
        };
      } else {
        ajaxFn = "previewEleTemalatePubItem";
        ajaxParams = {
          businessKey: openDialogObj.value.tempBusinessKey,
          version: openDialogObj.value.tempVersion,
          instanceData: row.instanceData.instanceData
        };
      }
      ajaxApi[ajaxFn](ajaxParams).then(res => {
        eleTemplateLoading.value = false;
        const blob = new Blob([res], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        openFeishuLinkPage(url);
      });
    };
    const handleEleTemplate = row => {
      eleTemplateDialog.value = false;
      emit("handleEleTemplate", row);
    };
    return {
      eleTemplateLoading,
      eleTemplateDialog,
      eleEleTemplateformParams,
      tableData,
      total,
      tableHeader,
      searchList,
      openDialog,
      previewItem,
      handleEleTemplate
    };
  }
});
</script>

<style lang="scss" scoped>
.pagination {
  text-align: right;
  padding-top: 10px;
}
</style>
