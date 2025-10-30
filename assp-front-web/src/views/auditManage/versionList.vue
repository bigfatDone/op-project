<template>
  <div>
    <div style="padding-bottom: 10px;">
      <el-button @click="goBack" size="mini">返回</el-button>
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
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea.vue";
import { SUBSIDY_TYPE_LIST } from "@/helper/constant";
import { useRouter, useRoute } from "@/hooks/useVueApi";

import { defineComponent, ref, onMounted } from "vue-demi";
import audit from "@/api/audit";
import moment from "moment"; //日期格式化插件

export default defineComponent({
  name: "versionList",
  components: {
    SearchArea
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const tableHeader = ref([
      {
        prop: "belongMarketClassifyName",
        label: "所属事业线",
        width: 150
      },
      {
        prop: "year",
        label: "年份",
        width: 120
      },
      {
        prop: "subsidyType",
        label: "补贴类型",
        width: 150,
        template: (h, props) => {
          let txt = SUBSIDY_TYPE_LIST.find(
            item => item.value === props.row.subsidyType
          );
          return h("span", txt && txt.label);
        }
      },
      {
        prop: "subSubsidyType",
        label: "子补贴类型",
        width: 150
      },
      {
        prop: "auditDt",
        label: "版本生效时间",
        template: (h, props) => {
          return h(
            "span",
            props.row.auditDt &&
              moment(props.row.auditDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "versionNo",
        label: "当前版本号",
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  viewInfo(props.row, props.row.status == 0 ? "edit" : "view");
                }
              }
            },
            props.row.versionNo
          );
        }
      },
      {
        prop: "status",
        label: "当前版本状态",
        width: 150,
        template: (h, props) => {
          let txt = "";
          switch (props.row.status) {
            case 0:
              txt = "草稿";
              break;
            case 1:
              txt = "已生效";
              break;
            default:
              txt = "";
              break;
          }
          return h(
            "span",
            {
              style: {
                color: props.row.status == 0 ? "#4B7902" : "#606266"
              }
            },
            txt
          );
        }
      },
      {
        prop: "auditDesc",
        label: "生效备注",
        width: 220
      },
      {
        prop: "lastUpdator",
        label: "更新人",
        width: 180
      },
      {
        prop: "lastUpdateDt",
        label: "更新时间",
        width: 180,
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.lastUpdateDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      }
    ]);
    const paramsConfig = ref([
      {
        formType: "select",
        placeholder: "所属事业部",
        key: "classify_code",
        type: "base",
        options: []
      },
      {
        formType: "select",
        placeholder: "年份",
        key: "year",
        type: "base",
        options: (function() {
          const currentYear = new Date().getFullYear();
          return [
            {
              value: currentYear - 2,
              label: currentYear - 2
            },
            {
              value: currentYear - 1,
              label: currentYear - 1
            },
            {
              value: currentYear,
              label: "今年"
            },
            {
              value: currentYear + 1,
              label: currentYear + 1
            }
          ];
        })()
      },
      {
        formType: "select",
        placeholder: "补贴类型",
        key: "subType",
        type: "base",
        options: SUBSIDY_TYPE_LIST
      }
    ]);
    const loading = ref(false);
    const tableData = ref([]);
    // 搜索逻辑
    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });
    function goBack() {
      this.$router.back();
    }
    function search() {
      const params = {
        querys: [
          {
            property: "projectKey",
            value: route.query.projectKey,
            operation: "EQUAL",
            group: "main",
            relation: "AND"
          }
        ],
        pageBean: {
          pageSize: pageParams.value.pageSize,
          page: pageParams.value.pageNo
        }
      };
      loading.value = true;
      audit
        .getListByProjectKey(params)
        .then(res => {
          tableData.value = res.rows;
          pageParams.value.total = res.total;
        })
        .finally(() => {
          loading.value = false;
        });
    }
    /**
     *  查看详情
     */
    function viewInfo(row, type) {
      router.push({
        name: "auditManageRuleList",
        query: {
          type,
          id: row.id,
          auditType: row.auditType
        }
      });
    }
    onMounted(() => {
      search();
    });
    return {
      paramsConfig,
      tableHeader,
      tableData,
      pageParams,
      search,
      goBack,
      loading
    };
  }
});
</script>
<style lang="scss" scoped></style>
