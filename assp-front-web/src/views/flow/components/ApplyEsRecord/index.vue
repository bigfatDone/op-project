<template>
  <div>
    <div class="text">
      <div>商场申报记录</div>
    </div>
    <el-row :gutter="20" style="padding: 10px 10px 20px;">
      <el-col :span="4">
        <el-select
          v-model="originSearch.business_year"
          size="small"
          placeholder="制度所属年份"
          clearable
        >
          <el-option
            v-for="item in yearsList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-select
          v-model="originSearch.status"
          size="small"
          placeholder="状态"
          clearable
        >
          <el-option
            v-for="item in flowCenterStatus"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-select
          v-model="originSearch.business_type_code"
          size="small"
          placeholder="补贴类型"
          disabled
          clearable
        >
          <el-option
            v-for="item in businessTypeList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-input
          v-model="originSearch.org_name"
          size="small"
          placeholder="请输入商场名称关键字"
          clearable
        >
        </el-input>
      </el-col>
      <el-col :span="4">
        <el-input
          v-model="originSearch.org_code"
          size="small"
          placeholder="请输入组织编码"
          clearable
        >
        </el-input>
      </el-col>
      <el-col :span="4">
        <el-button type="primary" size="small" @click="search">搜索</el-button>
        <el-button type="primary" size="small" @click="exportOut()"
          >导出全部</el-button
        >
      </el-col>
    </el-row>
    <op-table :data="tableData" :maxHeight="400" @load="loading">
      <op-column type="index" width="50" align="center" label="序号" />
      <op-column
        prop="dyfo_ad_subsidy_assp_ba.business_year"
        align="center"
        label="制度所属年份"
      />
      <op-column width="180" prop="name" align="center" label="标题">
        <template slot-scope="scope">
          <span class="title" @click="openDetail(scope.row.id)">{{
            scope.row.name
          }}</span>
        </template>
      </op-column>
      <op-column
        v-for="item of tableHeader"
        :key="item.prop"
        :label="item.label"
        :prop="item.prop"
        :type="item.type"
        :width="item.width"
        :nested="item.nested"
      ></op-column>
    </op-table>
    <div class="pages">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="searchParams.pageNo"
        :page-sizes="[5, 20, 50, 100]"
        :page-size="searchParams.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script>
import { getAsspApiParams } from "../../utils";
import miopFlowCenter from "@/api/flowCenter";
import ucApi from "@/api/uc";
import {
  FLOW_CENTER_STATUS,
  BPM_STATUS,
  ALL_FLOW_STATUS
} from "@/helper/constant";
import { getFlowCenterParams } from "@/helper";
import { downloadFile } from "@/helper/tool";
export default {
  name: "apply-es-record",
  props: {
    taskDetail: Object
  },
  data() {
    return {
      tableData: [],
      loading: false,
      searchParams: {
        pageSize: 5
      },
      total: 0,
      originSearch: {
        business_type_code: "11",
        business_year: ""
      },
      businessTypeList: [],
      subsidyProjectList: [],
      subsidyClassList: [],
      tableHeader: [
        {
          label: "流程编号",
          prop: "id"
        },
        {
          label: "审核状态",
          prop: "statusName"
        },
        {
          label: "所属事业部",
          prop: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name",
          nested: true
        },
        {
          label: "客户所属事业线",
          prop: "dyfo_general_subsidy_ba.ke_hu_belong_classify_name",
          nested: true
        },
        {
          label: "当前节点",
          prop: "groupTaskAliasName"
        },
        {
          label: "当前节点审核人",
          prop: "groupUserName"
        },
        {
          label: "BPM创建",
          prop: "dyfo_subsidy_bpm.bpmStatusName",
          nested: true
        },
        {
          label: "商场名称",
          prop: "dyfo_general_subsidy_apply_info_biz.org_name",
          nested: true
        },
        {
          label: "组织编码",
          prop: "dyfo_general_subsidy_apply_info_biz.org_code",
          nested: true
        },
        {
          label: "市场级别",
          prop: "dyfo_general_subsidy_apply_info_biz.market_level",
          nested: true
        },
        {
          label: "所属线别",
          prop: "dyfo_general_subsidy_apply_info_biz.belong_classify",
          nested: true
        },
        {
          label: "所属经销部",
          prop: "dyfo_general_subsidy_apply_info_biz.belong_department",
          nested: true
        },
        {
          label: "补贴分类",
          prop: "dyfo_general_subsidy_apply_info_biz.bu_tie_fen_lei",
          nested: true
        },
        {
          label: "申请补贴项目",
          prop: "dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu",
          nested: true
        },
        {
          label: "实际补贴金额",
          prop: "dyfo_general_subsidy_apply_info_biz.amountMoney",
          nested: true
        },
        {
          label: "备注",
          prop: "dyfo_general_subsidy_apply_info_biz.bei_zhu",
          nested: true
        }
      ]
    };
  },
  computed: {
    flowCenterStatus() {
      return Object.keys(FLOW_CENTER_STATUS).map(key => {
        key = {
          value: key,
          label: FLOW_CENTER_STATUS[key]
        };
        return key;
      });
    },
    yearsList() {
      const years = [];
      let date = new Date();
      let year = date.getFullYear() - 2;
      for (let i = 0; i < 4; i++) {
        if (i == 2) {
          years.push({
            label: "今年",
            value: String(year + i)
          });
        } else {
          years.push({
            label: year + i,
            value: String(year + i)
          });
        }
      }
      return years;
    }
  },
  mounted() {
    this.getSubsidyProject();
    this.getSubsidyClass();
    this.maintainRelationship();
  },
  methods: {
    getSubsidyProject() {
      ucApi.getUcDic(["ROOT_ASSP_common_subsidy_project"]).then(res => {
        this.subsidyProjectList = res.map(item => {
          return {
            value: item.label,
            key: item.value
          };
        });
      });
    },
    getSubsidyClass() {
      ucApi.getUcDic(["ROOT_ASSP_common_subsidy_classify"]).then(res => {
        this.subsidyClassList = res.map(item => {
          return {
            value: item.label,
            key: item.value
          };
        });
      });
    },
    setParams() {
      let params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {
          tenantId: {
            value: ["ASSP"],
            queryType: "IN"
          }
        },
        formTableParam: []
      };
      if (this.originSearch.status) {
        params.processInstanceParam.status = {
          value: [this.originSearch.status],
          queryType: "IN"
        };
      } else {
        params.processInstanceParam.status = {
          value: Object.keys(FLOW_CENTER_STATUS).map(key => key),
          queryType: "IN"
        };
      }
      let basicSearch = {
        business_type_code: this.originSearch.business_type_code,
        business_year: this.originSearch.business_year
      };
      let generalSearch = {
        ke_hu_belong_classify_type: this.taskDetail.data.dyfo_general_subsidy_ba
          .ke_hu_belong_classify_type
      };
      let generalBizSearch = {
        org_code:
          this.originSearch.org_code &&
          this.originSearch.org_code.toUpperCase(),
        org_name: this.originSearch.org_name
      };
      let basic = getFlowCenterParams("dyfo_ad_subsidy_assp_ba", basicSearch);
      let general = getFlowCenterParams(
        "dyfo_general_subsidy_ba",
        generalSearch
      );
      let generalBiz = getFlowCenterParams(
        "dyfo_general_subsidy_apply_info_biz",
        generalBizSearch
      );
      params.formTableParam.push(basic);
      params.formTableParam.push(general);
      params.formTableParam.push(generalBiz);
      return Object.assign(params, this.searchParams);
    },
    loadData(isSearch) {
      if (!(this.originSearch.org_name || this.originSearch.org_code)) {
        this.$message.warning("商场名称和组织编码必填一个");
        return false;
      }
      if (isSearch) this.$emit("paramsChange", this.originSearch);
      let params = this.setParams();
      this.loading = true;
      miopFlowCenter
        .getPageActiveListByEs(params)
        .then(res => {
          if (res.status) {
            this.tableData = res.data.records.map(item => {
              item.statusName = ALL_FLOW_STATUS[item.status];
              if (
                item &&
                item.dyfo_subsidy_bpm &&
                item.dyfo_subsidy_bpm.bpmStatus
              ) {
                item.dyfo_subsidy_bpm["bpmStatusName"] =
                  BPM_STATUS[item.dyfo_subsidy_bpm.bpmStatus];
              }
              let fen_lei = this.subsidyClassList.filter(
                i =>
                  item.dyfo_general_subsidy_apply_info_biz.bu_tie_fen_lei ==
                  i.key
              );
              item.dyfo_general_subsidy_apply_info_biz.bu_tie_fen_lei =
                fen_lei && fen_lei[0] && fen_lei[0].value;
              let xiang_mu = this.subsidyProjectList.filter(
                i =>
                  item.dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu ==
                  i.key
              );
              item.dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu =
                xiang_mu && xiang_mu[0] && xiang_mu[0].value;
              return item;
            });
            this.total = res.data.total;
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    // 获取维护关系
    maintainRelationship() {
      const postData = {
        groupRelation: "AND",
        params: {},
        querys: [
          {
            property: "TYPE",
            value: 1,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ],
        sorter: [
          {
            direction: "ASC",
            property: "id"
          }
        ]
      };
      this.originSearch.business_year = this.taskDetail.data.dyfo_ad_subsidy_assp_ba.business_year;
      if (this.taskDetail.data.dyfo_ad_subsidy_assp_ba.belong_classify_type) {
        postData.querys.push(
          getAsspApiParams(
            "businessOnlineId",
            this.taskDetail.data.dyfo_ad_subsidy_assp_ba.belong_classify_type,
            "main",
            "EQUAL",
            "AND"
          )
        );
      }
      miopFlowCenter.shopFlowSelectList(postData).then(res => {
        const list = res.rows.map(item => {
          return {
            value: String(item.businessType),
            label: item.businessTypeName
          };
        });
        // 去重
        this.businessTypeList = list.filter(
          (item, index, self) =>
            index === self.findIndex(t => t.value === item.value)
        );
      });
    },
    openDetail(id) {
      window.open(
        `${process.env.VUE_APP_PUMA_FRONT}` +
          "/work-flow/instance-flow?instId=" +
          id
      );
    },
    handleSizeChange(size) {
      this.searchParams.pageSize = size;
      this.loadData();
    },
    handleCurrentChange(pageNo) {
      this.searchParams.pageNo = pageNo;
      this.loadData();
    },
    search() {
      this.searchParams.pageNo = 1;
      this.loadData(true);
    },
    getExportParam() {
      let params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {
          tenantId: {
            value: ["ASSP"],
            queryType: "IN"
          }
        },
        formTableParam: []
      };
      params.processInstanceParam.status = {
        value: Object.keys(FLOW_CENTER_STATUS).map(key => key),
        queryType: "IN"
      };
      let basicSearch = {
        business_type_code: this.originSearch.business_type_code,
        business_year: this.originSearch.business_year
      };
      let generalSearch = {
        ke_hu_belong_classify_type: this.taskDetail.data.dyfo_general_subsidy_ba
          .ke_hu_belong_classify_type
      };
      let basic = getFlowCenterParams("dyfo_ad_subsidy_assp_ba", basicSearch);
      let general = getFlowCenterParams(
        "dyfo_general_subsidy_ba",
        generalSearch
      );
      params.formTableParam.push(basic);
      params.formTableParam.push(general);
      return params;
    },
    // 导出
    exportOut() {
      let exprotParams = {
        exportFileName: "商场填报记录",
        exportSheets: [
          {
            sheetName: "商场申报明细",
            headers: [
              {
                headerName: "制度所属年份",
                field: "dyfo_ad_subsidy_assp_ba.business_year"
              },
              {
                headerName: "标题",
                field: "name"
              },
              {
                headerName: "流程编号",
                field: "id"
              },
              {
                headerName: "审核状态",
                field: "status"
              },
              {
                headerName: "所属事业部",
                field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
              },
              {
                headerName: "客户所属事业线",
                field: "dyfo_general_subsidy_ba.ke_hu_belong_classify_name"
              },
              {
                headerName: "当前节点",
                field: "groupTaskAliasName"
              },
              {
                headerName: "当前节点审核人",
                field: "groupUserName"
              },
              {
                headerName: "BPM创建",
                field: "dyfo_subsidy_bpm.bpmStatus",
                format: {
                  type: "DICT",
                  enumFormat: [
                    {
                      value: "-",
                      key: 0
                    },
                    {
                      value: "未同步",
                      key: 1
                    },
                    {
                      value: "成功",
                      key: 2
                    },
                    {
                      value: "失败",
                      key: 3
                    }
                  ]
                }
              },
              {
                headerName: "商场名称",
                field: "dyfo_general_subsidy_apply_info_biz.org_name"
              },
              {
                headerName: "组织编码",
                field: "dyfo_general_subsidy_apply_info_biz.org_code"
              },
              {
                headerName: "市场级别",
                field: "dyfo_general_subsidy_apply_info_biz.market_level"
              },
              {
                headerName: "所属线别",
                field: "dyfo_general_subsidy_apply_info_biz.belong_classify"
              },
              {
                headerName: "所属经销部",
                field: "dyfo_general_subsidy_apply_info_biz.belong_department"
              },
              {
                headerName: "补贴分类",
                field: "dyfo_general_subsidy_apply_info_biz.bu_tie_fen_lei",
                format: {
                  type: "DICT",
                  enumFormat: this.subsidyClassList
                }
              },
              {
                headerName: "申请补贴项目",
                field: "dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu",
                format: {
                  type: "DICT",
                  enumFormat: this.subsidyProjectList
                }
              },
              {
                headerName: "实际补贴金额",
                field: "dyfo_general_subsidy_apply_info_biz.amountMoney"
              },
              {
                headerName: "备注",
                field: "dyfo_general_subsidy_apply_info_biz.bei_zhu"
              }
            ]
          }
        ],
        pageSize: 200,
        pageNo: 1
      };
      let exportParams = Object.assign(this.getExportParam(), exprotParams);
      miopFlowCenter.exportSubsidiesProject(exportParams).then(file => {
        downloadFile(
          file,
          `${exportParams.exportFileName}${new Date().getTime()}.xlsx`
        );
      });
    }
  }
};
</script>
<style lang="postcss" scoped>
.text {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  border-bottom: 1px solid #eee;
  font-size: 14px;
  margin-bottom: 10px;
  padding: 0.5em 1em;
}
.pages {
  text-align: center;
  margin-top: 8px;
}
.title {
  cursor: pointer;
  color: #f59a23;
}
</style>
