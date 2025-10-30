<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="120px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <el-form-item> <BSTimeSelector v-model="seleTime"/></el-form-item>
            <el-form-item label="所属事业部">
              <BSClassifySelector
                ref="djRelation"
                v-model="businessOnlineId"
                :updateClassify="updateClassify"
              />
            </el-form-item>
            <el-form-item label="项目模板">
              <ht-select
                v-model="curModel"
                placeholder="全部项目模板"
                :options="allModels"
                :props="{ key: 'id', value: 'name' }"
                clearable
              />
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search()" type="primary"
                >查询
              </el-button>
            </el-form-item>
            <el-form-item>
              <el-button
                v-if="hasPermission('BSDataNodeViewExport')"
                icon="el-icon-right"
                @click="exportExcel"
                type="primary"
                >导出
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-header>
      <el-main style="padding-top: 0">
        <el-table
          :row-style="{ height: '42px' }"
          ref="mainTable"
          :data="tableData"
          :border="true"
          style="width: 100%"
        >
          <el-table-column type="index" width="50" align="center" label="序号">
          </el-table-column>
          <el-table-column
            property="nodeName"
            width="280"
            align="center"
            label="节点"
          ></el-table-column>
          <el-table-column
            label="已完成主流节点的平均时间（天）"
            align="center"
          >
            <el-table-column
              align="center"
              :label="item.attrName"
              v-for="(item, index) in head"
              :key="`attr${index}`"
            >
              <template v-slot="{ row }">
                {{ row[item.attr] | filterNull }}
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column label="主流节点完成及时率" align="center">
            <el-table-column
              align="center"
              :label="item.attrName"
              v-for="(item, index) in head"
              :key="`attr${index}`"
            >
              <template v-slot="{ row }">
                {{ row[item.attrA] | filterTimelyRate }}
              </template>
            </el-table-column>
          </el-table-column>
        </el-table>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";
import BSClassifySelector from "../Components/BSClassifySelector.vue";
import BSTimeSelector from "./BSTimeSelector.vue";
import { downloadFile } from "@/helper/tool";
import Permission from "@/mixins/permission.js";

export default {
  name: "DjServiceCountList",
  mixins: [Permission],
  components: {
    BSClassifySelector,
    BSTimeSelector
  },
  data() {
    return {
      seleTime: [],
      head: [],
      allModels: [],
      curModel: "",
      tableData: [],
      fullscreenLoading: false,
      businessOnlineId: "",
      hasClassifys: []
    };
  },
  filters: {
    filterNull(value) {
      return value == null || value == undefined ? "/" : value;
    },
    filterTimelyRate(value) {
      if (value == null || value == undefined) return "/";
      let fixed = value == 0 || value == 1 ? 0 : 2;
      return (value * 100).toFixed(fixed) + "%";
    }
  },
  computed: {},
  watch: {
    businessOnlineId(nval, old) {
      this.curModel = "";
      this.getAllModels(nval);
      // this.search();
    },
    tableData: {
      handler() {
        this.$nextTick(() => {
          this.$refs.mainTable.doLayout();
        });
      },
      deep: true
    }
  },
  mounted() {},
  methods: {
    getAllModels(businessOnlineId) {
      if (!businessOnlineId) {
        this.allModels = [];
        return;
      }
      let queryFilter = {
        belongMarketClassify: businessOnlineId,
        versionType: "MASTER",
        draft: "NEGATIVE"
      };
      req
        .post("${ssms}/projectTemplate/getTemplateFlowNodes", queryFilter)
        .then(res => {
          this.allModels =
            res && res.data && res.data.data && res.data.data.data
              ? res.data.data.data
              : [];
        });
    },
    hasPower() {
      if (!this.hasClassifys || !this.hasClassifys.length) {
        this.$message.warning("您没有此菜单的数据权限！");
        return false;
      }
      return true;
    },
    search() {
      if (!this.hasPower()) return;
      this.fullscreenLoading = true;
      let queryFilter = this.getQuerys();
      req
        .post("${ssms}/projectStatistics/mainStream", queryFilter)
        .then(res => {
          this.head = [];
          this.tableData = [];
          if (res && res.data && res.data.status) {
            const allData = res.data.data.dataMapping;
            let index = 0,
              nodeCodeList = [];
            for (let key in allData) {
              let itemList = allData[key];
              let attr = `attr${index}`,
                attrA = `attrA${index}`;
              index++;
              this.head.push({
                attrName: this.getClassfyName(key),
                attr,
                attrA
              });
              if (!itemList || !itemList.length) continue;
              itemList.forEach(item => {
                if (item.nodeCode == "MF100") return;
                let dataIndex = nodeCodeList.indexOf(item.nodeCode);
                if (dataIndex == -1) {
                  let newItem = { ...item };
                  newItem[attr] = item.avgDay;
                  newItem[attrA] = item.timelyRate;
                  nodeCodeList.push(item.nodeCode);
                  this.tableData.push(newItem);
                } else {
                  this.tableData[dataIndex][attr] = item.avgDay;
                  this.tableData[dataIndex][attrA] = item.timelyRate;
                }
              });
            }
            this.tableData.sortList("nodeCode");
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    getClassfyName(key) {
      const obj = this.hasClassifys.find(item => {
        return item.orgBelongMarketClassify == key;
      });
      return obj.orgBelongMarketClassifyName;
    },
    exportExcel() {
      if (!this.hasPower()) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出建店主流节点完成情况表",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let params = this.getQuerys(1);
      req
        .post("${ssms}/projectStatistics/exportMainStream", params, "blob")
        .then(res => {
          downloadFile(res.data, "建店主流节点完成情况表.xlsx");
        })
        .finally(() => {
          loading.close();
        });
    },
    getQuerys(isExport) {
      var queryFilter = isExport ? {} : { pageNo: 1, pageSize: 500 };
      if (this.curModel) {
        queryFilter.templateIds = [this.curModel];
      }
      if (this.businessOnlineId) {
        queryFilter.belongMarketClassifies = [this.businessOnlineId];
      }
      if (this.seleTime && this.seleTime.length == 2) {
        queryFilter.dateTimes = [
          this.seleTime[0] + " 00:00:00",
          this.seleTime[1] + " 23:59:59"
        ];
      }
      return queryFilter;
    },
    updateClassify(data, orgClassify, userType, isGetData) {
      this.hasClassifys = data || [];
      this.search();
    }
  }
};
</script>

<style lang="scss" scoped></style>
