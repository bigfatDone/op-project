<template>
  <div>
    <div class="custom-tree-container">
      <div class="detailsSection">
        <el-button
          class="exportButton"
          type="primary"
          size="mini"
          @click.stop="addData()"
          v-if="hasPermission('serviceConfigurationManagement_addButton')"
        >
          +添加
        </el-button>
        <div v-loading="loading">
          <op-table :data="data" :row-style="rowStyle" :stripe="false">
            <op-column
              v-for="(column, index) in asideList.header"
              :key="index"
              :type="column.type"
              :width="column.width"
              :template="column.template"
              :min-width="column.minWidth"
              :label="column.name"
              :prop="column.key"
              :fixed="column.fixed"
            ></op-column>
          </op-table>
          <el-pagination
            v-if="total > 0"
            @size-change="search()"
            @current-change="search()"
            :current-page.sync="marketParams.pageNo"
            :page-sizes="[10, 20, 50, 100, 200, 300]"
            :page-size.sync="marketParams.pageSize"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            class="pagination"
          ></el-pagination>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, getCurrentInstance } from "vue-demi";
import subsidyMarketing from "@/api/subsidyMarketing";
import { Message, MessageBox } from "element-ui";
import Permission from "@/mixins/permission";
import AddTepiAudit from "../AddTepiAudit";
import DisabledTepiAudit from "../DisabledTepiAudit";
import useUserInfo from "@/hooks/useUserInfo";

export default defineComponent({
  name: "DisplayDesignDepartment",
  mixins: [Permission],
  props: {
    specialProjects: {
      type: Array,
      default: () => []
    },
    specialCondition: {
      type: Array,
      default: () => []
    },
    classifyList: {
      type: Array,
      default: () => []
    }
  },
  setup(props) {
    const { proxy } = getCurrentInstance();
    const { hasAuthority, allBelongClassify } = useUserInfo();
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1
    });
    let asideList = ref({
      name: "展示设计部根据情形取人配置表",
      key: "zssjbgjqxpzb",
      isActive: false,
      contentType: "table",
      header: [
        { name: "事业部", width: 150, key: "belongClassifyTypeName" },
        { name: "特批项目", width: 180, key: "specialProjectName" },
        { name: "特批情形", width: 180, key: "specialSituationName" },
        {
          name: "情形编码",
          width: 100,
          key: "specialSituationCode"
        },
        { name: "配置人员", width: 120, key: "reviewerName" },
        { name: "人员工号", width: 100, key: "reviewerAccount" },
        {
          name: "状态",
          width: 80,
          key: "status",
          template: (h, props) => {
            return translateStatus(props.row.status);
          }
        },
        { name: "备注说明", width: 80, key: "remark" },
        { name: "创建时间", width: 200, key: "createDt" },
        { name: "创建人", width: 100, key: "creator" },
        { name: "禁用时间", width: 200, key: "lastUpdateDt" },
        { name: "禁用人", width: 100, key: "lastUpdator" },
        {
          name: "操作",
          template: (h, props) => {
            if (
              proxy.hasPermission(
                "serviceConfigurationManagement_disableButton"
              ) &&
              props.row.status != 0
            ) {
              return h(
                "el-button",
                {
                  props: {
                    type: "text"
                  },
                  on: {
                    click: () => {
                      toDisabled(props.row);
                    }
                  }
                },
                "禁用"
              );
            }
          },
          width: 100,
          fixed: "right"
        }
      ],
      buttonList: ["add"]
    });
    let total = ref(0);
    let loading = ref(false);
    let data = ref([]);
    let listData = ref({});

    const search = () => {
      if (
        !(
          hasAuthority("marketClassifyManager") ||
          hasAuthority("asspDepartmentAdmin") ||
          hasAuthority("asspAdmin")
        )
      )
        return;
      const params = {
        pageBean: marketParams.value,
        querys: []
      };
      if (hasAuthority("asspAdmin")) {
        params.querys.push({
          property: "belongClassifyType",
          value: props.classifyList.map(item => item.value),
          operation: "IN",
          group: "main",
          relation: "AND"
        });
      } else {
        params.querys.push({
          property: "belongClassifyType",
          value: allBelongClassify.value,
          operation: "IN",
          group: "main",
          relation: "AND"
        });
      }
      loading.value = true;
      total.value = 0;
      subsidyMarketing
        .subsidiesTepiAuditList(params)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            data.value = res.data.data.rows;
            total.value = res.data.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };

    const addData = () => {
      AddTepiAudit({
        specialProjects: props.specialProjects,
        specialCondition: props.specialCondition
      }).then(form => {
        loading.value = true;
        subsidyMarketing
          .subsidiesTepiAuditAdd(form)
          .then(res => {
            if (res.status === 200 && res.data.status) {
              Message.success("新增成功");
              search();
            }
          })
          .finally(() => {
            loading.value = false;
          });
      });
    };

    function toDisabled(row) {
      DisabledTepiAudit({ row }).then(form => {
        loading.value = true;
        subsidyMarketing
          .subsidiesTepiAuditAdd(form)
          .then(res => {
            if (res.status === 200 && res.data.status) {
              Message.success("禁用成功");
              search();
            }
          })
          .finally(() => {
            loading.value = false;
          });
      });
    }
    const translateStatus = val => {
      let text = "";
      switch (val) {
        case 1:
          text = "有效";
          break;
        case 0:
          text = "无效";
          break;
        default:
          break;
      }
      return text;
    };

    const rowStyle = ({ row, rowIndex }) => {
      if (row.status === 0) {
        return { color: "#C0C0C0" };
      }
    };

    search();
    return {
      loading,
      marketParams,
      total,
      data,
      addData,
      search,
      asideList,
      translateStatus,
      listData,
      rowStyle,
      toDisabled
    };
  }
});
</script>

<style lang="scss" scoped>
.detailsSection {
  margin-left: 30px;
  height: calc(100vh - 150px);
  .search-container {
    margin-bottom: 12px;
    .el-row .el-col {
      margin-bottom: 5px;
    }
  }
  .pagination {
    margin-top: 15px;
    text-align: right;
  }
}

.exportButton {
  margin-bottom: 15px;
}
.activeList {
  background: #fde6c8;
}
.treeSection {
  height: calc(100vh - 198px);
  overflow: scroll;
}
::v-deep {
  .handle .el-button {
    padding: 5px 10px;
  }

  .dialog-footer {
    text-align: center;
  }
  .el-card__body {
    padding: 20px 0;
  }
}
</style>
