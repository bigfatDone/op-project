<template>
  <div>
    <!-- 搜索框 -->
    <el-form
      :inline="true"
      :model="searchParam"
      class="demo-form-inline"
      v-if="isOppein"
    >
      <el-form-item>
        <el-input
          v-model="searchParam.orgNo"
          placeholder="输入商场组织编码精准搜索"
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-input
          v-model="searchParam.orgName"
          placeholder="输入商场名称精准搜索"
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-input
          v-model="searchParam.orgMarketManageRightCode"
          placeholder="输入经营权编码精准搜索"
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="search">搜索</el-button>
        <span
          style="margin-left: 10px;color: red;"
          v-if="
            !searchParam.orgNo &&
              !searchParam.orgMarketManageRightCode &&
              !searchParam.orgNo
          "
          >请输入检索条件</span
        >
      </el-form-item>
    </el-form>
    <!-- 表格 -->
    <op-table :data="tableData" style="width: 100%" v-loading="loading">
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
      >
      </op-column>
      <op-column label="操作" width="140" v-if="applyInfo.classify">
        <template slot-scope="scope">
          <el-button type="text" @click="handleSelect(scope.row)">
            {{ getButtonText() }}
          </el-button>
        </template>
      </op-column>
    </op-table>
    <!-- 分页组件 -->
    <el-pagination
      v-if="isOppein"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pageData.pageNo"
      :page-sizes="[20, 50, 100]"
      :page-size="pageData.pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="pageData.total"
    />
  </div>
</template>

<script>
import { useRouter } from "@/hooks/useVueApi";
import { defineComponent, ref, onMounted } from "vue-demi";
import UC from "@/api/uc";
import { Message } from "element-ui";
import { useClassify } from "@/views/groupInvestment/composables/useClassify";
import useUserInfo from "@/hooks/useUserInfo";
import flowCenter from "@/api/flowCenter";

export default defineComponent({
  name: "SelectMallRight",
  props: {
    applyInfo: {
      type: Object,
      default: () => ({})
    }
  },
  setup(props) {
    // 搜索参数
    const searchParam = ref({
      orgNo: "",
      orgName: "",
      orgMarketManageRightCode: "",
      pageNo: 1,
      pageSize: 20
    });

    const router = useRouter();
    const { userId, isOppein, hasAuthority, orgNo } = useUserInfo();
    const { belongClassifyList, hasInvestmentAdmin } = useClassify();
    const isInvestmentAdmin = hasInvestmentAdmin();
    const loading = ref(false);
    // 表格数据
    const tableData = ref([]);
    const tableHeader = ref([
      { label: "序号", type: "index" },
      { label: "商场名称", prop: "orgName" },
      { label: "商场组织编码", prop: "orgNo" },
      { label: "经营权编码", prop: "orgMarketManageRightCode" },
      { label: "品牌品类", prop: "marketManageRightDetailBrandStrName" },
      { label: "招商渠道", prop: "marketManageRightDetailChannelStrName" },
      { label: "区域名称", prop: "orgMarketManageAreaName" },
      { label: "所属经销部", prop: "orgBelongClassifySalesName" },
      { label: "所属部门", prop: "orgBelongDepartmentName" },
      { label: "所属线别", prop: "orgBelongClassifyName" },
      { label: "市场级别", prop: "orgMarketRank" },
      { label: "法人", prop: "orgLegalPersonName" },
      { label: "所属事业部", prop: "orgBelongMarketClassifyName" },
      {
        label: "状态",
        prop: "orgForbiddenStatus",
        template: (h, props) => {
          let statusTextObj = {
            0: "正常",
            1: "拟淘汰",
            2: "淘汰"
          };
          return statusTextObj[props.row.orgForbiddenStatus] || "-";
        }
      }
    ]);

    // 分页数据
    const pageData = ref({
      total: 0,
      pageNo: 1,
      pageSize: 20
    });

    // 搜索方法
    const search = async () => {
      const params = {};
      if (isOppein) {
        const { orgNo, orgName, orgMarketManageRightCode } = searchParam.value;
        if (!orgNo && !orgName && !orgMarketManageRightCode) {
          Message.warning("请输入搜索条件");
          return;
        }
        for (let key in searchParam.value) {
          if (searchParam.value[key] !== "") {
            params[key] = searchParam.value[key];
          }
        }
        if (
          !hasAuthority("asspAdmin")
        ) {
          params.orgStoreAdminId = userId.value;
        }
      } else {
        params.orgNo = orgNo.value;
        params.pageSize = 200;
      }
      if (props.applyInfo.classify) {
        params.orgBelongMarketClassify = props.applyInfo.classify;
      }
      if (props.applyInfo.applyType) {
        if (["TCLC", "BGLC"].includes(props.applyInfo.applyType)) {
          params.forbiddenStatusList  = [0];
        } else if (["XDLC"].includes(props.applyInfo.applyType)) {
          params.forbiddenStatusList  = [0, 1, 2];
        }
      }
      loading.value = true;
      try {
        const response = await UC.selectOrgManageRightInfoListByCon(params);
        tableData.value = response.data.records;
        pageData.value.total = response.data.total;
      } catch (error) {
        console.error("获取数据失败", error);
        Message.error("获取数据失败，请稍后重试");
      }
      loading.value = false;
    };

    // 分页大小改变
    const handleSizeChange = val => {
      searchParam.value.pageSize = val;
      searchParam.value.pageNo = 1;
      search();
    };

    // 当前页码改变
    const handleCurrentChange = val => {
      searchParam.value.pageNo = val;
      search();
    };
    // 查看是否已经有发起流程
    const testRight = async (row, flowKey) => {
      loading.value = true;
      const response = await flowCenter.getPumaFlowDef(flowKey);
      if (!response.status || !response.data || !response.data.total) {
        loading.value = false;
        Message.warning(
          `该经营权属于${row.orgBelongMarketClassifyName}，暂不支持退出`
        );
        return false;
      }
      let modelKey = getFlowKey(row);
      if (modelKey.includes('TCLC')) {
        modelKey = "TCLC";
      }
      let params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {
          status: { value: ["APPLYING", "REJECT"], queryType: "IN" },
          modelKey: { value: [modelKey], queryType: "LIKE" }
        },
        formTableParam: [
          {
            formTableName: "dyfo_market_info_base",
            selectFieldList: [
              {
                fieldName: "rights_code",
                value: [row.orgMarketManageRightCode],
                queryType: "IN"
              }
            ]
          }
        ],
        pageSize: 1,
        pageNo: 1
      };
      if (flowKey.includes('JXSXSXBGSQLC')) {
        params.formTableParam = [
          {
            formTableName: "dyfo_market_info_base",
            selectFieldList: [
              { 
                fieldName: "mall_organization_code", 
                value: [row.orgNo], 
                queryType: "IN" 
              }
            ]
          }
        ]
      }
      const res = await flowCenter.getFlowInstListByEs(params);
      loading.value = false;
      if (res.status) {
        if (res.data.records.length) {
          let message = "该经营权已发起过退出流程，请勿重复发起";
          if (flowKey.includes('JXSXSXBGSQLC')) {
            message = "该商场已发起过经销商信息变更流程，请勿重复发起";
          }
          Message.warning(message);
          return false;
        }
        return true;
      }
    };
    function getFlowKey(row) {
      const orgBelongMarketClassify = row.orgBelongMarketClassify.replace(
        /-/g,
        "_"
      );
      let flowKey = `${orgBelongMarketClassify}_TCLC_${
        isOppein ? "JT" : "SC"
      }`;
      if (props.applyInfo.applyType && props.applyInfo.applyType === "XDLC") {
        flowKey = "YLXDSCSQLC";
      } else if (props.applyInfo.applyType && props.applyInfo.applyType === "BGLC") {
        flowKey = "JXSXSXBGSQLC";
      }
      return flowKey;
    }
    function getButtonText() {
      let buttonText = "发起退出";
      if (props.applyInfo.applyType && props.applyInfo.applyType === "XDLC") {
        buttonText = "发起遗留下单";
      } else if (props.applyInfo.applyType && props.applyInfo.applyType === "BGLC") {
        buttonText = "发起经销商信息变更";
      }
      return buttonText;
    }
    async function handleSelect(row) {
      let flowKey = getFlowKey(row);
      if (flowKey.includes('JXSXSXBGSQLC')) {
        flowKey = isOppein ? "JXSXSXBGSQLC_JT" : "JXSXSXBGSQLC_SC";
      }
      if (!(await testRight(row, flowKey))) return;
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      const queryOb = {
        user,
        mallMsg: row
      };
      sessionStorage.setItem(
        "mallManage",
        Base64.encode(JSON.stringify(queryOb))
      );
      router.push({
        name: "flowStart",
        query: {
          flowKey,
          type: "investment"
        }
      });
    }
    onMounted(() => {
      if (!isOppein) search();
    });
    return {
      loading,
      searchParam,
      tableData,
      tableHeader,
      pageData,
      search,
      handleSizeChange,
      handleCurrentChange,
      handleSelect,
      isOppein,
      getButtonText
    };
  }
});
</script>

<style scoped>
/* 可以添加样式 */
</style>
