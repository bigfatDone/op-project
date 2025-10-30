<template>
  <div class="abnormal">
    <div>
      <el-button @click="goBack" size="mini">返回</el-button>
    </div>
    <component
      :is="activeComponent"
      :tableData="tableData"
      :dictTypeList="dictTypeList"
    ></component>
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
</template>
<script>
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { defineComponent, ref, onMounted, provide, toRefs } from "vue-demi";
import AbnormalCoefficientStandard from "./components/AbnormalCoefficientStandard";
import AbnormalShop from "./components/AbnormalShop";
import audit from "@/api/audit";
import { Loading } from "element-ui";

export default defineComponent({
  name: "abnormalList",
  components: { AbnormalCoefficientStandard, AbnormalShop },
  props: {
    type: String,
    classify: String,
    year: String,
    subsidyType: String
  },
  setup(props) {
    const route = useRoute();
    const router = useRouter();
    const activeComponent = ref(null);
    const tableData = ref([]);
    const dictTypeList = ref([]);

    const { classify, year, subsidyType } = toRefs(props);

    provide("classify", classify);
    provide("year", year);
    provide("subsidyType", subsidyType);

    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });
    async function search() {
      const params = {
        pageBean: {
          pageSize: pageParams.value.pageSize,
          page: pageParams.value.pageNo
        },
        querys: [
          {
            property: "reportId",
            value: route.query.id,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      };
      let loadingInstance = Loading.service({ fullscreen: true }); //开始
      const res = await audit.getAuditReportData(params);
      tableData.value = res.rows.map(item => {
        const data = item.content && JSON.parse(item.content).data;
        if (data) {
          Object.assign(item, data);
        }
        return item;
      });
      pageParams.value.total = res.total;
      loadingInstance.close(); // 结束
    }
    async function getDicFromUc() {
      const res = await audit.getDicfromUc({
        dictTypeList: ["ROOT_ASSP_subsidy_calculate"]
      });
      dictTypeList.value = Array.isArray(res)
        ? res.map(item => {
            return {
              label: item.label,
              value: item.value,
              code: item.code
            };
          })
        : [];
    }
    function goBack() {
      router.go(-1);
    }
    onMounted(async () => {
      await getDicFromUc();
      await search();
      if (props.type === "coefficient_standard") {
        activeComponent.value = "AbnormalCoefficientStandard";
      } else {
        activeComponent.value = "AbnormalShop";
      }
    });
    return {
      activeComponent,
      goBack,
      pageParams,
      search,
      tableData,
      dictTypeList
    };
  }
});
</script>
<style>
.drop-container .column-display-checkbox {
  max-width: 1400px;
}
</style>
<style lang="scss" scoped>
.abnormal {
}
</style>
