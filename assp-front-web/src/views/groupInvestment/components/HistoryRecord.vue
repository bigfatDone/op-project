<template>
  <div v-loading="loading">
    <div style="margin-top:15px">
      <op-table
        :data="tableData"
        :maxHeight="650"
        style="width: 800px"
        v-loading="loading"
      >
        <op-column label="序号" width="50" type="index"></op-column>
        <op-column label="操作事项" prop="operateItem">
          <template slot-scope="scope">
            <span>
              {{ transformName(scope.row.operateItem) }}
            </span>
          </template>
        </op-column>
        <op-column label="操作人" prop="operator"></op-column>
        <op-column label="操作时间" prop="createDt">
          <template slot-scope="scope">
            <span>
              {{ moment(scope.row.createDt).format("YYYY-MM-DD HH:mm:ss") }}
            </span>
          </template>
        </op-column>
      </op-table>
    </div>
  </div>
</template>
<script>
import { operateItemList } from "../constract/dic";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";

import { defineComponent, ref, onMounted, watch } from "vue-demi";
import investment from "@/api/investment";
import moment from "moment"; //日期格式化插件

export default defineComponent({
  name: "HistoryRecord",
  setup() {
    const router = useRouter();
    const route = useRoute();
    const loading = ref(false);
    const tableData = ref([]);

    // 搜索逻辑
    const pageParams = ref({
      pageSize: 200,
      pageNo: 1,
      total: 0
    });
    const optionsList = ref({
      operateItemList: operateItemList
    });

    function search() {
      const params = {
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize
      };
      if (route.name == "groupInvestmentCustomerDetail") {
        // 客户管理操作
        params.dealerId = route.query.id;
      } else {
        // 意向客户操作
        params.businessId = route.query.id;
      }
      loading.value = true;
      investment
        .operateRecordList(params)
        .then(res => {
          tableData.value = res.data;
        })
        .finally(() => {
          loading.value = false;
        });
    }
    function transformName(val) {
      const peek = optionsList.value.operateItemList.find(item => {
        return item.value === val;
      });
      return peek ? peek.label : val;
    }
    onMounted(async () => {
      search();
    });
    return {
      tableData,
      pageParams,
      loading,
      optionsList,

      moment,
      transformName,
      search
    };
  }
});
</script>
<style lang="scss" scoped></style>
