<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10">
        <el-col :span="2" v-if="!isCollaborative">
          <el-select
            clearable
            v-model="marketParams.supplierCode"
            style="width:100%;"
            placeholder="外部服务商"
          >
            <el-option
              v-for="list in supplierData"
              :key="list.id"
              :label="list.supplierName"
              :value="list.supplierCode"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-select
            v-model="marketParams.status"
            style="width:100%;"
            placeholder="全部状态"
            clearable
          >
            <el-option label="成功" value="SUCCESS"></el-option>
            <el-option label="失败" value="FAIL"></el-option>
          </el-select>
        </el-col>

        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.interfaceName"
            placeholder="接口名称关键字模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.businessId"
            placeholder="业务单号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.requestParam"
            placeholder="参数模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="search()">搜索</el-button>
        </el-col>
      </el-row>
    </div>
    <div class="list-container">
      <op-table :data="tableData" :loading="loading">
        <op-column
          v-for="(column, index) in tableHeader"
          :key="index"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :fixed="column.fixed"
        ></op-column>
        <op-column
          fixed="right"
          label="操作"
          :width="150"
          label-class-name="handleCol"
        >
          <template slot-scope="scope">
            <el-button type="text" @click="viewDetail(scope.row)"
              >查看
            </el-button>
            <el-button
              type="text"
              @click="againSync(scope.row)"
              v-if="
                hasPermission('resynchronization-button', 'ASSP_CS') &&
                  scope.row.againSync === true &&
                  scope.row.status === 'FAIL'
              "
              >再次同步
            </el-button>
          </template>
        </op-column>
      </op-table>
      <el-pagination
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
</template>
<script>
import { defineComponent, ref, computed } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message } from "element-ui";
import Permission from "@/mixins/permission";

export default defineComponent({
  name: "voucherLog",
  mixins: [Permission],
  components: {},
  props: {
    id: {
      type: String,
      default: ""
    }
  },
  setup(props) {
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1
    });
    const serverType = ref("");
    const total = ref(0);
    const router = useRouter();
    const route = useRoute();
    const tableData = ref([]);
    const logtableHeader = [
      {
        name: "序号",
        type: "index"
      },
      {
        name: "业务单号",
        width: 160,
        key: "businessId"
      },
      {
        name: "服务商名称",
        width: 160,
        key: "supplierName"
      },
      {
        name: "服务商编码",
        width: 260,
        key: "supplierCode"
      },
      {
        name: "类型",
        width: 260,
        key: "type",
        template: (h, props) => {
          return h("span", {}, translateType(props.row.type));
        }
      },
      { name: "接口名称", width: 220, key: "interfaceName" },
      {
        name: "状态",
        width: 150,
        key: "status",
        template: (h, props) => {
          return h("span", {}, translateStatus(props.row.status));
        }
      },
      { name: "接口明细", key: "requestParam" }
    ];
    const accesslogTableHeader = [
      {
        name: "序号",
        type: "index"
      },
      {
        name: "业务单号",
        width: 160,
        key: "serviceOrderId"
      },
      {
        name: "服务商名称",
        width: 160,
        key: "serviceProviderName"
      },
      {
        name: "服务商编码",
        width: 260,
        key: "serviceProviderCode"
      },
      {
        name: "类型",
        width: 260,
        key: "type",
        template: (h, props) => {
          return h("span", {}, translateType(props.row.type));
        }
      },
      { name: "接口名称", width: 220, key: "interfaceName" },
      {
        name: "状态",
        width: 150,
        key: "status",
        template: (h, props) => {
          return h("span", {}, translateStatus(props.row.status));
        }
      },
      { name: "接口明细", key: "requestParam" }
    ];
    const loading = ref(false);
    let supplierData = ref([]);
    const serviceProviderList = ref([]);
    const isCollaborative = computed(() => {
      return route.name === "consumerSalesAccessLogPage";
    });
    const tableHeader = computed(() => {
      return isCollaborative.value ? accesslogTableHeader : logtableHeader;
    });

    const search = () => {
      loading.value = true;
      let ajaxUrl = "logPage";
      if (isCollaborative.value) {
        ajaxUrl = "getAcessLogList";
        marketParams.value.orderDescs = [
          {
            col: "create_dt",
            property: "createDt",
            desc: true
          }
        ];
        if (marketParams.value.businessId) {
          marketParams.value.serviceOrderId = marketParams.value.businessId;
        } else {
          marketParams.value.serviceOrderId = null;
        }
      }
      consumerSalesService[ajaxUrl](marketParams.value)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            if (isCollaborative.value) {
              res.data.data.records.forEach(item => {
                const serviceProviderObj = serviceProviderList.value.find(
                  x => x.value === item.serviceProviderCode
                );
                item.serviceProviderName = serviceProviderObj.label;
              });
            }
            tableData.value = res.data.data.records;
            total.value = res.data.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };

    const translateStatus = value => {
      let text = "";
      switch (value) {
        case "SUCCESS":
          text = "成功";
          break;
        case "FAIL":
          text = "失败";
          break;
        default:
          break;
      }
      return text;
    };
    const translateType = value => {
      let text = "";
      switch (value) {
        case "TO":
          text = "欧派调服务商";
          break;
        case "BACK":
          text = "服务商调欧派";
          break;
        default:
          break;
      }
      return text;
    };
    const againSync = row => {
      consumerSalesService
        .deleteContent({ id: row.id })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            Message.success("同步成功");
            search();
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const viewDetail = row => {
      router.push({
        name: "consumerSalesVoucherLogDetails",
        query: { id: row.id, isCollaborative: isCollaborative.value }
      });
    };
    const supplierList = data => {
      consumerSalesService
        .supplierList({ status: "EFFECTIVE" })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            supplierData.value = res.data.data;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const getServiceProviderList = () => {
      consumerSalesService.toGetServiceProviderList().then(res => {
        if (res.data.status) {
          serviceProviderList.value = res.data.data.map(x => {
            return {
              label: x.name,
              value: x.code
            };
          });
        }
      });
    };
    getServiceProviderList();
    supplierList();
    search();
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      translateStatus,
      serverType,
      againSync,
      viewDetail,
      supplierList,
      supplierData,
      isCollaborative
    };
  }
});
</script>
<style lang="scss" scoped>
.datePick {
  width: calc(100% - 68px);
}
.market-list {
  padding: 15px;
  .search-container {
    .el-row .el-col {
      margin-bottom: 15px;
    }
  }
  .pagination {
    text-align: right;
  }
}
.title {
  font-size: 14px;
}
.createTimelabel {
  display: inline-block;
  width: 68px;
}
</style>
