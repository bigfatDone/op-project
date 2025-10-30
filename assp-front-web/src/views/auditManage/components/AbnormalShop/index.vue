<template>
  <div class="container">
    <div class="btn">
      <!-- <el-button size="small" type="primary"> 导出全部字段</el-button> -->
      <el-button size="small" type="primary" @click="exportAuditReportData">
        导出</el-button
      >
      <op-table-header-config
        v-if="dicList.length"
        table-id="abnormalShop"
        class="config"
      ></op-table-header-config>
    </div>
    <div v-if="dicList.length">
      <op-table
        :data="tableData"
        :maxHeight="700"
        table-id="abnormalShop"
        v-loading="loading"
        :headerCellClassName="headerClass"
      >
        <op-column
          v-for="(column, index) in tableHeader"
          :key="column.prop + index"
          :type="column.type"
          :width="column.width"
          :label="column.label"
          :template="column.template"
          :tooltip-template="column.tooltipTemplate"
          :prop="column.prop"
          :fixed="column.fixed"
          :hidden="column.hidden"
          :show-tooltip="column.showTooltip"
        >
          <template slot="header" v-if="column.prop == 'subsidyDesc'">
            <el-popover
              placement="top-start"
              width="200"
              trigger="hover"
              content="取<确认申请>节点的最后一次的审批意见"
            >
              <el-button
                slot="reference"
                size="small"
                type="text"
                class="tips"
                icon="el-icon-question"
                >补贴申请描述</el-button
              >
            </el-popover>
          </template>
        </op-column>
        <op-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="viewInfo(scope.row)"
              >查看
            </el-button>
          </template>
        </op-column>
      </op-table>
    </div>
    <edit-entity-shop
      ref="EditEntityShop"
      :marketType="getDictOrginal('ROOT_ASSP_market_type')"
      :shopDecorateType="getDictOrginal('ROOT_ASSP_reform_type')"
      :shopType="getDictOrginal('ROOT_ASSP_new_shop_type')"
      :shopChannel="getDictOrginal('ROOT_ASSP_shop_channel')"
      :shopPositionType="getDictOrginal('ROOT_ASSP_shop_location')"
      :marketLayout="getDictOrginal('ROOT_ASSP_maket_arrangement')"
      :customerProperty="getDictOrginal('ROOT_ASSP_customer_properties')"
    ></edit-entity-shop>
  </div>
</template>
<script>
import { useRouter, useRoute } from "@/hooks/useVueApi";
import moment from "moment"; //日期格式化插件
import { downloadFile } from "@/helper/tool";
import configList from "../ShopAttribute/configList.json";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
import { useAbnormalExport } from "@/views/auditManage/composables/useAbnormalExport";
import subsidyMarketing from "@/api/subsidyMarketing";
import EditEntityShop from "@/views/marketSubsidy/components/EditEntityShop/index.vue";

import { defineComponent, ref, onMounted, toRefs, inject } from "vue-demi";
import { Loading } from "element-ui";
import audit from "@/api/audit";
import ucApi from "@/api/uc";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";
import { useHeaders } from "@/views/marketSubsidy/composables/useHeaders";

export default defineComponent({
  name: "AbnormalShop",
  components: {
    EditEntityShop
  },
  props: {
    tableData: {
      type: Array,
      default() {
        return [];
      }
    }
  },
  setup(props) {
    const EditEntityShop = ref(null);
    const subsidySelection = ref({
      businessOnlineId: "",
      year: "",
      businessType: ""
    });
    const subsidyType = inject("subsidyType");
    const classify = inject("classify");
    const year = inject("year");

    subsidySelection.value.businessOnlineId = classify.value;
    subsidySelection.value.year = year.value;
    subsidySelection.value.businessType = subsidyType.value;

    const { getMainFieldHeadersByFormConfig, ready } = useHeaders(
      subsidySelection
    );
    const { shopHeader, getDictOrginal } = useAbnormalExport();

    const router = useRouter();
    const route = useRoute();
    const dicList = ref([]);
    const shopConfigs = ref([]);
    const { tableData } = toRefs(props);
    const tableHeader = ref([
      {
        prop: "title",
        label: "标题",
        width: 400,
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
            props.row.title
          );
        }
      },
      {
        prop: "instId",
        label: "单号",
        width: "150"
      },
      {
        prop: "status",
        label: "单据状态",
        width: "150",
        template: (h, props) => {
          return h("span", FLOW_CENTER_STATUS[props.row.status]);
        }
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name",
        label: "所属事业线",
        width: "150",
        hidden: true
      },
      {
        prop: "orgName",
        label: "商场名称",
        width: "150"
      },
      {
        prop: "orgNo",
        label: "组织编码",
        width: "150"
      },
      {
        prop: "shopName",
        label: "店面名称",
        width: "150",
        template: (h, props) => {
          if (route.params.year == "2023") {
            return h(
              "el-link",
              {
                props: {
                  type: "primary"
                },
                on: {
                  click: () => {
                    handleViewShop(props.row);
                  }
                }
              },
              props.row.shopName
            );
          } else {
            return h("span", props.row.shopName);
          }
        }
      },
      {
        prop: "shopCode",
        label: "店面编码",
        width: "150"
      },
      {
        prop: "scanDt",
        label: "排查异常时间",
        width: "180",
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.scanDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "subsidyDesc",
        label: "补贴申请描述",
        width: "250"
      },
      {
        prop: "startTime",
        label: "填报提交时间",
        width: "180",
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.startTime).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "endTime",
        label: "流程结束时间",
        width: "180",
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.endTime).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "shopCustomizeCode",
        label: "审计制度-门店自编号",
        width: "180"
      }
    ]);
    const loading = ref(false);

    /**
     *  查看详情
     */
    function viewInfo(row) {
      router.push({
        name: "applyDetail",
        query: {
          instId: row.instId
        },
        params: {
          category: FLOW_CATEGORY.YXBT
        }
      });
    }
    // 修改条件字段的表头样式
    function headerClass(val) {
      const { column } = val;
      if (["审计制度-门店自编号"].includes(column.label)) {
        return "";
      } else if (column.label.indexOf("审计") !== -1) {
        return "condition-header";
      }
    }
    async function initCondition() {
      configList.forEach(item => {
        if (item.dict_type) {
          shopConfigs.value.push({
            field_name: item.field_name,
            field_desc: item.field_desc,
            dict_type: item.dict_type
          });
          if (item.compare_form_fields && item.compare_form_fields.length > 0) {
            item.compare_form_fields.forEach(i => {
              shopConfigs.value.push({
                field_name: i.field_name,
                field_desc: i.field_desc,
                dict_type: item.dict_type
              });
            });
          }
        }
      });
      if (tableData.value.length > 0 && tableData.value[0].content) {
        const head = JSON.parse(tableData.value[0].content).head;
        head.forEach(item => {
          let column = {
            prop: item.colKey,
            label: item.name,
            width: "180"
          };
          if (shopConfigs.value.some(i => i.field_name === column.prop)) {
            column.template = (h, props) => {
              let peek = dicList.value.find(
                i => i.value === props.row[item.colKey]
              );
              return h("span", peek && peek.label);
            };
          }
          if (column.label.indexOf("时间") > -1) {
            column.template = (h, props) => {
              return h(
                "span",
                props.row[item.colKey] &&
                  moment(Number(props.row[item.colKey])).format(
                    "YYYY-MM-DD HH:mm:ss"
                  )
              );
            };
          }
          tableHeader.value.push(column);
        });
      }

      // const headers = await getMainFieldHeadersByFormConfig();

      tableHeader.value.push(
        {
          prop: "shopScanConfig",
          label: "排查的店面字段",
          width: "180"
        },
        {
          prop: "exceptionField",
          label: "异常店面字段",
          width: "180"
        },
        {
          prop: "versionNo",
          label: "命中制度版本号",
          width: "180",
          template: (h, props) => {
            return h(
              "el-link",
              {
                props: {
                  type: "primary"
                },
                on: {
                  click: () => {
                    viewRule(props.row, "view");
                  }
                }
              },
              props.row.versionNo
            );
          }
        }
      );
    }
    /**
     *  查看详情
     */
    function viewRule(row, type) {
      router.push({
        name: "auditManageRuleList",
        query: {
          type,
          id: row.auditInstConfigId,
          auditType: route.query.auditType
        }
      });
    }
    function getUcDic() {
      const dics = configList
        .filter(item => {
          return item.dict_type;
        })
        .map(item => item.dict_type);
      ucApi.getUcDic(dics).then(res => {
        dicList.value = res;
      });
    }
    function filterDic(type) {
      return dicList.value
        .filter(item => item.type === type)
        .map(item => {
          return {
            key: item.value,
            value: item.label
          };
        });
    }
    function exportAuditReportData() {
      const headers = tableHeader.value.map(item => {
        let column = {
          headerName: item.label,
          field: item.prop
        };
        if (item.label.indexOf("时间") !== -1) {
          column.format = {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          };
        } else if (shopConfigs.value.some(i => i.field_name === item.prop)) {
          const peek = shopConfigs.value.find(i => i.field_name === item.prop);
          column.format = {
            type: "DICT",
            enumFormat: filterDic(peek.dict_type)
          };
        } else if (item.prop == "status") {
          let enums = Object.keys(FLOW_CENTER_STATUS).map(key => {
            return { key, value: FLOW_CENTER_STATUS[key] };
          });
          column.format = {
            type: "DICT",
            enumFormat: enums
          };
        }
        return column;
      });
      const params = {
        reportId: route.query.id,
        exportFileName: "店面属性明细",
        exportSheets: [
          {
            sheetName: "店面属性明细",
            headers:
              route.params.year == "2023"
                ? [...headers, ...shopHeader.value]
                : headers
          }
        ]
      };
      let loadingInstance = Loading.service({ fullscreen: true }); //开始
      audit.exportAuditReportData(params).then(res => {
        loadingInstance.close(); // 结束
        downloadFile(res, "店面属性异常明细.xlsx");
      });
    }
    function handleViewShop(row) {
      const params = {
        pageBean: { pageSize: 20, page: 1, total: 1 },
        querys: [
          {
            group: "main",
            operation: "EQUAL",
            property: "shopNo",
            relation: "AND",
            value: row.shopCode
          }
        ],
        sorter: [{ direction: "DESC", property: "id" }]
      };
      subsidyMarketing.shopInfoList(params).then(res => {
        if (res.status === 200) {
          const resData =
            res.data.data.rows.length > 0 ? res.data.data.rows[0] : {};
          EditEntityShop.value.onShow(resData, "view");
        }
      });
    }
    onMounted(() => {
      getUcDic();
      initCondition();
    });
    return {
      viewInfo,
      exportAuditReportData,
      tableHeader,
      dicList,
      headerClass,
      loading,
      EditEntityShop,
      getDictOrginal
    };
  }
});
</script>
<style lang="scss" scoped>
.container {
  .btn {
    margin-bottom: 10px;
    justify-content: flex-end;
    display: flex;
    .config {
      margin-left: 10px;
    }
  }
  .tips {
    color: rgb(55, 65, 81);
    font-weight: bold;
    vertical-align: bottom;
  }
}
</style>
<style lang="postcss">
.container {
  .condition-header {
    background-color: #fdf6ed !important;
  }
}
</style>
