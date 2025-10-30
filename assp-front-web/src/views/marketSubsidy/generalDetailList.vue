<template>
  <div>
    <div class="buttonSection">
      <el-tabs v-model="activeName" @tab-click="handleTagClick">
        <el-tab-pane label="通用补贴明细(集团发起)" name="first"></el-tab-pane>
        <el-tab-pane
          label="通用补贴明细(经销商发起)"
          name="second"
        ></el-tab-pane>
      </el-tabs>
      <search-area
        :params.sync="activeName == 'first' ? searchParams : searchJxsParams"
        :paramsConfig.sync="paramsConfig"
        @handle-search="search"
        :showSearchBtn="true"
        ref="searchArea"
      >
        <template v-slot:button>
          <el-button type="primary" @click="handleExport()">导出</el-button>
        </template>
      </search-area>
    </div>
    <div>
      <op-table :data="tableData" :maxHeight="700" v-loading="loading">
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
          :nested="column.nested"
        ></op-column>
      </op-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        style="text-align: right;"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <customerServiceRobot sessionAsk="查补贴"></customerServiceRobot>
  </div>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect";
import SearchArea from "@/components/list/SearchArea.vue";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
import { getFlowCenterParams } from "@/helper";
import { useRouter } from "@/hooks/useVueApi";
import ucApi from "@/api/uc";
import { downloadFile } from "@/helper/tool";

import { defineComponent, ref, onMounted, computed } from "vue-demi";
import { useMergeClassify } from "./composables/useMergeClassify";
import miopFlowCenter from "@/api/flowCenter";
import { useSystemSelect } from "./composables/useProject";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";
import customerServiceRobot from "@/components/customerServiceRobot/index";

export default defineComponent({
  name: "generalDetailList",
  components: {
    SubsidySelect,
    SearchArea,
    customerServiceRobot
  },
  setup() {
    const router = useRouter();
    const { getProjectMergeClassify, getSortClassify } = useMergeClassify();
    const { classifyList, yeasList } = useSystemSelect();
    const tableHeader = computed(() => {
      if (activeName.value == "first") {
        return [
          {
            prop: "name",
            label: "标题",
            width: 380,
            fixed: "left",
            template: (h, props) => {
              return h(
                "el-link",
                {
                  props: {
                    type: "primary"
                  },
                  on: {
                    click: () => {
                      viewInfo(props.row);
                    }
                  }
                },
                props.row.name
              );
            }
          },
          {
            prop: "id",
            label: "编号",
            width: 150
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.org_name",
            label: "商场名称",
            nested: true,
            width: 150
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.org_code",
            label: "组织编码",
            nested: true,
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.k3Code",
            label: "K3客户编码",
            nested: true,
            width: 160
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.k3Name",
            label: "K3客户名称",
            width: 160
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.legal_person",
            label: "法人",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.province",
            label: "省份",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.org_address",
            label: "商场地址",
            width: 180
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.market_level",
            label: "市场级别",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.belong_classify",
            label: "所属线别",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.belong_department",
            label: "所属经销部",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.bu_tie_fen_lei",
            label: "补贴分类",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu",
            label: "补贴项目",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.amountMoney",
            label: "实际补贴金额",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.bei_zhu",
            label: "备注",
            width: 220
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.profitOrgCode",
            label: "承担部门组织编码",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.profitOrgName",
            label: "承担部门组织名称",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.profitDepartCode",
            label: "收益承担部门编码",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.profitDepartName",
            label: "收益承担部门名称",
            width: 120
          }
        ]
      } else {
        return [
          {
            prop: "name",
            label: "标题",
            width: 380,
            fixed: "left",
            template: (h, props) => {
              return h(
                "el-link",
                {
                  props: {
                    type: "primary"
                  },
                  on: {
                    click: () => {
                      viewInfo(props.row);
                    }
                  }
                },
                props.row.name
              );
            }
          },
          {
            prop: "id",
            label: "流程编号",
            width: 150
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.org_name",
            label: "申请商场",
            nested: true,
            width: 150
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.org_code",
            label: "商场组织编码",
            nested: true,
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.k3Code",
            label: "K3客户编码",
            nested: true,
            width: 160
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.k3Name",
            label: "K3客户名称",
            width: 160
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu",
            label: "申请补贴项目",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.amountMoney",
            label: "补贴金额(元)",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.bei_zhu",
            label: "备注",
            width: 220
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.belong_classify",
            label: "所属线别",
            width: 120
          },
          {
            prop: "dyfo_general_subsidy_apply_info_biz.province",
            label: "省份",
            width: 120
          }
        ];
      }
    });
    const paramsConfig = computed(() => {
      if (activeName.value == "first") {
        return [
          {
            formType: "input",
            key: "org_name",
            placeholder: "输入商场名称关键字模糊查询",
            type: "base"
          },
          {
            formType: "input",
            key: "k3Name",
            style: { width: "320px" },
            placeholder: "输入K3客户名称关键字模糊查询",
            type: "base"
          },
          {
            formType: "input",
            key: "legal_person",
            placeholder: "输入法人关键字模糊查询",
            type: "base"
          },
          {
            formType: "input",
            key: "org_code",
            placeholder: "输入组织编码精确查询",
            type: "base"
          },
          {
            formType: "input",
            key: "k3Code",
            placeholder: "输入K3客户编码精确查询",
            type: "base"
          },
          {
            formType: "input",
            key: "bei_zhu",
            placeholder: "输入备注关键字模糊查询",
            type: "base"
          }
        ]
      } else {
        return [
          {
            formType: "select",
            placeholder: "所属事业部",
            key: "belong_classify_type",
            type: "base",
            options: getSortClassify(classifyList.value)
          },
          {
            formType: "select",
            placeholder: "年份",
            key: "business_year",
            type: "base",
            options: (function() {
              const currentYear = new Date().getFullYear();
              return [
                {
                  value: String(currentYear - 3),
                  label: currentYear - 3
                },
                {
                  value: String(currentYear - 2),
                  label: currentYear - 2
                },
                {
                  value: String(currentYear - 1),
                  label: currentYear - 1
                },
                {
                  value: String(currentYear),
                  label: "今年"
                }
              ];
            })()
          },
          {
            formType: "select",
            placeholder: "状态",
            key: "status",
            type: "base",
            options: (function() {
              return Object.keys(FLOW_CENTER_STATUS).map(key => {
                return {
                  label: FLOW_CENTER_STATUS[key],
                  value: key
                };
              });
            })()
          },
          {
            formType: "input",
            key: "id",
            placeholder: "请输入单号精确查询",
            type: "base"
          },
          {
            formType: "input",
            key: "name",
            placeholder: "输入标题关键词",
            type: "base"
          },
          {
            formType: "input",
            key: "org_name",
            placeholder: "请输入商场名称模糊查询",
            type: "base"
          },
          {
            formType: "input",
            key: "org_code",
            placeholder: "请输入商场组织编码精确查询",
            type: "base"
          }
        ];
      }
    });
    const loading = ref(false);
    const tableData = ref([]);
    const subsidyProjectList = ref([]);
    const subsidyClassList = ref([]);
    const activeName = ref("first");
    // 搜索逻辑
    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });
    const searchParams = ref({
      org_name: "",
      k3Name: "",
      legal_person: "",
      org_code: "",
      k3Code: "",
      bei_zhu: ""
    });
    const searchJxsParams = ref({});
    function handleParams() {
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
      const basicSearch = {
        business_type_code: activeName.value == "first" ? "11" : "12"
      };
      const generalSearch = {};
      const generalBizSearch = {};
      if (activeName.value == "first") {
        generalSearch.in = {
          ke_hu_belong_classify_type: classifyList.value.reduce((prev, cur) => {
            prev.push(cur.value);
            return prev;
          }, [])
        };
        params.processInstanceParam.status = {
          value: Object.keys(FLOW_CENTER_STATUS).map(key => key),
          queryType: "IN"
        };
      } else {
        if (!searchJxsParams.value.belong_classify_type) {
          basicSearch.in = {
            belong_classify_type: classifyList.value.reduce((prev, cur) => {
              prev.push(cur.value);
              return prev;
            }, [])
          };
        }
        if (searchJxsParams.value.id) {
          params.processInstanceParam.id = {
            value: [searchJxsParams.value.id],
            queryType: "EQ"
          };
        }
        // if (searchJxsParams.value.name) {
        //   params.processInstanceParam.name = {
        //     value: [searchJxsParams.value.name],
        //     queryType: "LIKE"
        //   };
        // }
        if (searchJxsParams.value.status) {
          params.processInstanceParam.status = {
            value: [searchJxsParams.value.status],
            queryType: "EQ"
          };
        } else {
          params.processInstanceParam.status = {
            value: Object.keys(FLOW_CENTER_STATUS).map(key => key),
            queryType: "IN"
          };
        }
      }
      const searchData =
        activeName.value == "first"
          ? searchParams.value
          : searchJxsParams.value;
      Object.keys(searchData).forEach(key => {
        if (searchData[key]) {
          if (activeName.value == "first") {
            generalBizSearch[key] = searchData[key];
            if (key === "org_code")
              generalBizSearch[key] = searchData[key].toUpperCase();
          } else {
            if (!["status", "id"].includes(key)) {
              basicSearch[key] = searchData[key];
              if (key === "org_code")
                basicSearch[key] = searchData[key].toUpperCase();
            }
          }
        }
      });
      const basicParams = getFlowCenterParams(
        "dyfo_ad_subsidy_assp_ba",
        basicSearch
      );
      const generalParams = getFlowCenterParams(
        "dyfo_general_subsidy_ba",
        generalSearch
      );
      const generalBizParams = getFlowCenterParams(
        "dyfo_general_subsidy_apply_info_biz",
        generalBizSearch
      );

      params.formTableParam.push(basicParams);
      params.formTableParam.push(generalParams);
      params.formTableParam.push(generalBizParams);

      return Object.assign(params, {
        pageSize: pageParams.value.pageSize,
        pageNo: pageParams.value.pageNo
      });
    }
    /**
     * 搜索明细数据
     */
    function search() {
      const params = handleParams();
      loading.value = true;
      miopFlowCenter
        .getPageActiveListByEs(params)
        .then(res => {
          if (res.status) {
            tableData.value = res.data.records.map(item => {
              if (!item.dyfo_general_subsidy_apply_info_biz) {
                item.dyfo_general_subsidy_apply_info_biz = {};
              }
              let fen_lei = subsidyClassList.value.filter(
                i =>
                  item.dyfo_general_subsidy_apply_info_biz.bu_tie_fen_lei ==
                  i.key
              );
              item.dyfo_general_subsidy_apply_info_biz.bu_tie_fen_lei =
                fen_lei && fen_lei[0] && fen_lei[0].value;
              let xiang_mu = subsidyProjectList.value.filter(
                i =>
                  item.dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu ==
                  i.key
              );
              item.dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu =
                xiang_mu && xiang_mu[0] && xiang_mu[0].value;
              return item;
            });
            pageParams.value.total = res.data.total;
          }
        })
        .finally(() => (loading.value = false));
    }
    /**
     *  查看详情
     */
    function viewInfo(row) {
      router.push({
        name: "applyDetail",
        query: {
          instId: row.id
        },
        params: {
          category: FLOW_CATEGORY.YXBT
        }
      });
    }
    /**
     * 导出
     */
    function handleExport() {
      let exprotParams
      if (activeName.value == "first") {
        exprotParams = {
          exportFileName: "通用补贴明细",
          exportSheets: [
            {
              sheetName: "通用补贴明细",
              headers: [
                {
                  headerName: "标题",
                  field: "name"
                },
                {
                  headerName: "编号",
                  field: "id"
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
                  headerName: "K3客户编码",
                  field: "dyfo_general_subsidy_apply_info_biz.k3Code"
                },
                {
                  headerName: "K3客户名称",
                  field: "dyfo_general_subsidy_apply_info_biz.k3Name"
                },
                {
                  headerName: "法人",
                  field: "dyfo_general_subsidy_apply_info_biz.legal_person"
                },
                {
                  headerName: "省份",
                  field: "dyfo_general_subsidy_apply_info_biz.province"
                },
                {
                  headerName: "商场地址",
                  field: "dyfo_general_subsidy_apply_info_biz.org_address"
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
                    enumFormat: subsidyClassList.value
                  }
                },
                {
                  headerName: "补贴项目",
                  field: "dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu",
                  format: {
                    type: "DICT",
                    enumFormat: subsidyProjectList.value
                  }
                },
                {
                  headerName: "实际补贴金额",
                  field: "dyfo_general_subsidy_apply_info_biz.amountMoney"
                },
                {
                  headerName: "备注",
                  field: "dyfo_general_subsidy_apply_info_biz.bei_zhu"
                },
                {
                  headerName: "承担部门组织编码",
                  field: "dyfo_general_subsidy_apply_info_biz.profitOrgCode"
                },
                {
                  headerName: "承担部门组织名称",
                  field: "dyfo_general_subsidy_apply_info_biz.profitOrgName"
                },
                {
                  headerName: "收益承担部门编码",
                  field: "dyfo_general_subsidy_apply_info_biz.profitDepartCode"
                },
                {
                  headerName: "收益承担部门名称",
                  field: "dyfo_general_subsidy_apply_info_biz.profitDepartName"
                }
              ]
            }
          ],
          pageSize: 5000,
          pageNo: 1
        };
      } else {
        exprotParams = {
          exportFileName: "通用补贴明细(经销商发起)",
          exportSheets: [
            {
              sheetName: "sheet1",
              headers: [
                {
                  headerName: "标题",
                  field: "name"
                },
                {
                  headerName: "流程编号",
                  field: "id"
                },
                {
                  headerName: "单据状态",
                  field: "status"
                },
                {
                  headerName: "流程开始时间",
                  field: "startTime",
                  format: {
                    type: "TIME",
                    timeFormat: "yyyy-MM-dd HH:mm:ss"
                  }
                },
                {
                  headerName: "流程结束时间",
                  field: "endTime",
                  format: {
                    type: "TIME",
                    timeFormat: "yyyy-MM-dd HH:mm:ss"
                  }
                },
                {
                  headerName: "申请商场",
                  field: "dyfo_ad_subsidy_assp_ba.org_name"
                },
                {
                  headerName: "商场组织编码",
                  field: "dyfo_ad_subsidy_assp_ba.org_code"
                },
                {
                  headerName: "K3客户编码",
                  field: "dyfo_general_subsidy_apply_info_biz.k3Code"
                },
                {
                  headerName: "K3客户名称",
                  field: "dyfo_general_subsidy_apply_info_biz.k3Name"
                },
                {
                  headerName: "补贴项目",
                  field: "dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu",
                  format: {
                    type: "DICT",
                    enumFormat: subsidyProjectList.value
                  }
                },
                {
                  headerName: "补贴金额(元)",
                  field: "dyfo_general_subsidy_apply_info_biz.amountMoney"
                },
                {
                  headerName: "备注",
                  field: "dyfo_general_subsidy_apply_info_biz.bei_zhu"
                },
                {
                  headerName: "附件依据",
                  field: "dyfo_general_subsidy_apply_info_biz.attachment_basis"
                },
                {
                  headerName: "是否特批",
                  field: "dyfo_ad_subsidy_assp_ba.tepi",
                  format: {
                    type: "DICT",
                    enumFormat: [
                      {
                        value: "否",
                        key: "0"
                      },
                      {
                        value: "是",
                        key: "1"
                      }
                    ]
                  }
                },
                {
                  headerName: "代理商类型",
                  field: "dyfo_ad_subsidy_assp_ba.org_type"
                },
                {
                  headerName: "法人",
                  field: "dyfo_ad_subsidy_assp_ba.legal_person"
                },
                {
                  headerName: "法人电话",
                  field: "dyfo_ad_subsidy_assp_ba.legal_person_phone"
                },
                {
                  headerName: "加盟时间",
                  field: "dyfo_ad_subsidy_assp_ba.join_time",
                  format: {
                    type: "TIME",
                    timeFormat: "yyyy-MM-dd HH:mm:ss"
                  }
                },
                {
                  headerName: "省份",
                  field: "dyfo_ad_subsidy_assp_ba.province"
                },
                {
                  headerName: "商场地址",
                  field: "dyfo_ad_subsidy_assp_ba.org_address"
                },
                {
                  headerName: "市场级别",
                  field: "dyfo_ad_subsidy_assp_ba.market_level"
                },
                {
                  headerName: "所属线别",
                  field: "dyfo_ad_subsidy_assp_ba.belong_classify"
                },
                {
                  headerName: "所属经销部",
                  field: "dyfo_ad_subsidy_assp_ba.belong_department"
                }
              ]
            },
            {
              sheetName: "sheet2",
              headers: [
                {
                  headerName: "流程编号",
                  field: "id"
                },
                {
                  headerName: "工厂合同自编号",
                  field: "dyfo_standard_product_subsidy_info.productOrderNo"
                },
                {
                  headerName: "品类",
                  field: "dyfo_standard_product_subsidy_info.category"
                },
                {
                  headerName: "产品名称",
                  field: "dyfo_standard_product_subsidy_info.product_name"
                },
                {
                  headerName: "产品编码",
                  field: "dyfo_standard_product_subsidy_info.product_code"
                },
                {
                  headerName: "扣款日期",
                  field: "dyfo_standard_product_subsidy_info.deduction_date",
                  format: {
                    type: "TIME",
                    timeFormat: "yyyy-MM-dd HH:mm:ss"
                  }
                },
                {
                  headerName: "下单每台结算金额(元)",
                  field: "dyfo_standard_product_subsidy_info.order_settlement_amount_per_unit"
                },
                {
                  headerName: "下单数量",
                  field: "dyfo_standard_product_subsidy_info.order_quantity"
                },
                {
                  headerName: "下单结算金额(元)",
                  field: "dyfo_standard_product_subsidy_info.order_settlement_amount"
                },
                {
                  headerName: "补贴计算方式",
                  field: "dyfo_standard_product_subsidy_info.subsidy_calculation_method"
                },
                {
                  headerName: "本次补贴比例(%)",
                  field: "dyfo_standard_product_subsidy_info.current_subsidy_rate"
                },
                {
                  headerName: "每台补贴金额(元)",
                  field: "dyfo_standard_product_subsidy_info.subsidy_amount_per_unit"
                },
                {
                  headerName: "本次补贴金额(元)",
                  field: "dyfo_standard_product_subsidy_info.current_subsidy_amount"
                }
              ]
            }
          ],
          pageSize: 5000,
          pageNo: 1
        };
      }
      let exportParams = Object.assign(handleParams(), exprotParams);
      loading.value = true;
      miopFlowCenter
        .exportSubsidiesProject(exportParams)
        .then(file => {
          downloadFile(
            file,
            `${exportParams.exportFileName}${new Date().getTime()}.xlsx`
          );
        })
        .finally(() => {
          loading.value = false;
        });
    }
    function getSubsidyProject() {
      ucApi.getUcDic(["ROOT_ASSP_common_subsidy_project"]).then(res => {
        subsidyProjectList.value = res.map(item => {
          return {
            value: item.label,
            key: item.value
          };
        });
      });
    }
    function getSubsidyClass() {
      ucApi.getUcDic(["ROOT_ASSP_common_subsidy_classify"]).then(res => {
        subsidyClassList.value = res.map(item => {
          return {
            value: item.label,
            key: item.value
          };
        });
      });
    }
    function handleTagClick() {
      console.log(activeName.value);
      pageParams.value.pageNo = 1;
      search();
    }
    onMounted(() => {
      getSubsidyProject();
      getSubsidyClass();
      // FIXME: 这里有异步的问题，要想办法等classifyList有值才能请求
      loading.value = true;
      setTimeout(() => {
        search();
      }, 500);
    });
    return {
      getProjectMergeClassify,
      getSortClassify,
      tableHeader,
      tableData,
      pageParams,
      searchJxsParams,
      paramsConfig,
      search,
      searchParams,
      loading,
      activeName,
      handleExport,
      handleTagClick
    };
  }
});
</script>
<style lang="scss" scoped></style>
