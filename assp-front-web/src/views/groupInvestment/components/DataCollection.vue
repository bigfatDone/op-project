<template>
  <div v-loading="loading">
    <el-form
      label-position="right"
      label-width="150px"
      size="small"
      style="margin-top: 8px;"
    >
      <el-row>
        <el-col :span="6">
          <el-form-item label="资料类型">
            <el-select
              style="width:100%;"
              v-model="searchParams.type"
              placeholder="请选择"
              clearable
            >
              <el-option
                v-for="item in optionsList.dataType"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="" label-width="40px">
            <el-button
              size="small"
              icon="el-icon-search"
              type="primary"
              @click="search(true)"
              >搜索
            </el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div style="margin: 20px;">
      <op-table :data="tableData" v-loading="loading">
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
        <op-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="handleClick('view', scope.row)"
              >查看</el-button
            >
          </template>
        </op-column>
      </op-table>
    </div>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea.vue";
import { dataType } from "../constract/dic";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";

import { defineComponent, ref, onMounted, watch } from "vue-demi";
import investment from "@/api/investment";
import moment from "moment"; //日期格式化插件

export default defineComponent({
  name: "DataCollection",
  components: {
    SearchArea
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const tableHeader = ref([
      {
        type: "index",
        label: "序号",
        width: 50
      },
      {
        prop: "type",
        label: "资料类型",
        template: (h, props) => {
          const peek = dataType.find(item => item.value == props.row.type);
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "writeDt",
        label: "客户填写时间",
        template: (h, props) => {
          return h(
            "span",
            props.row.writeDt &&
              moment(props.row.writeDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "customerName",
        label: "客户姓名"
      },
      {
        prop: "customerMobile",
        label: "客户手机号码"
      },
      {
        prop: "initiator",
        label: "发起人"
      },
      {
        prop: "id",
        label: "编号"
      }
    ]);
    const loading = ref(false);
    const tableData = ref([]);
    const searchParams = ref({
      type: "",
      potentialCustomerId: ""
    });
    // 搜索逻辑
    const pageParams = ref({
      pageSize: 200,
      pageNo: 1,
      total: 0
    });
    const optionsList = ref({
      dataType: dataType
    });
    function handleClick(type, row) {
      if (type == "view") {
        router.push({
          name: "groupInvestmentDataCollectionDetail",
          query: {
            id: row.id,
            type: row.type == "JOIN_INFO_COLLECTION" ? "join" : "qualify"
          }
        });
      } else if (type == "delete") {
        MessageBox.confirm("删除后不可恢复，请确认是否继续删除？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          loading.value = true;
          investment
            .registerCustomerDelete({ id: row.id })
            .then(res => {
              if (res.status) {
                Message.success("删除成功");
                search();
              }
            })
            .finally(() => {
              loading.value = false;
            });
        });
      }
    }
    function search() {
      const params = {
        ...searchParams.value,
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize
      };
      loading.value = true;
      investment
        .potentialCustomerDataRecord(params)
        .then(res => {
          tableData.value = res.data;
        })
        .finally(() => {
          loading.value = false;
        });
    }

    onMounted(async () => {
      searchParams.value.potentialCustomerId = route.query.id;
      search();
    });
    return {
      searchParams,
      tableHeader,
      tableData,
      pageParams,
      loading,
      optionsList,

      search,
      handleClick
    };
  }
});
</script>
<style lang="scss" scoped></style>
