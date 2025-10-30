<template>
  <div>
    <el-form
      style="margin-top: 10px;flex-wrap: wrap;margin-left: 10px;"
      :inline="true"
      size="small"
    >
      <el-form-item label="加盟时间">
        <el-date-picker
          style="width: 350px;margin-right: 10px;"
          v-model="time"
          type="daterange"
          value-format="timestamp"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        >
        </el-date-picker>
        <el-button
          size="small"
          icon="el-icon-search"
          type="primary"
          @click="search(true)"
          >搜索
        </el-button>
      </el-form-item>
    </el-form>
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
        <op-column label="操作" width="220" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" @click="handleClick('message', scope.row)"
              >加盟信息</el-button
            >
            <el-button type="text" @click="handleClick('agreement', scope.row)"
              >加盟协议</el-button
            >
            <el-button type="text" @click="handleClick('fee', scope.row)"
              >加盟费用</el-button
            >
          </template>
        </op-column>
      </op-table>
    </div>
  </div>
</template>
<script>
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";
import useUserInfo from "@/hooks/useUserInfo";
import { investmentChannels } from "./constract/dic";

import { defineComponent, ref, onMounted } from "vue-demi";
import investment from "@/api/investment";
import moment from "moment"; //日期格式化插件
import Permission from "@/mixins/permission.js";

export default defineComponent({
  name: "customerManage",
  mixins: [Permission],
  components: {},
  setup() {
    const router = useRouter();
    const route = useRoute();
    // 流程选择模块
    const { isOppein, orgNo } = useUserInfo();
    const tableHeader = ref([
      {
        type: "index",
        label: "序号",
        fixed: "left",
        width: 50
      },
      {
        prop: "joinDateTime",
        label: "加盟签批通过时间",
        width: 180,
        template: (h, props) => {
          return h(
            "span",
            props.row.joinDateTime &&
              moment(props.row.joinDateTime).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "customerName",
        label: "客户姓名",
        width: 150
      },
      {
        prop: "customerMobile",
        label: "客户手机号码",
        width: 150
      },
      {
        prop: "idCard",
        label: "身份证号码",
        width: 150
      },
      {
        prop: "intentDepositAmount",
        label: "实缴保证金",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            { style: "color:#09f;" },
            props.row.intentDepositAmount
          );
        }
      },
      {
        prop: "channel",
        label: "招商渠道",
        width: 150,
        template: (h, props) => {
          const peek = investmentChannels.find(
            item => item.value == props.row.channel
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "brandCategoryName",
        label: "欲加盟品牌-品类",
        width: 150
      },
      {
        prop: "name",
        label: "欲加盟区域",
        width: 220
      },
      {
        prop: "province",
        label: "实际加盟区域",
        width: 220,
        template: (h, props) => {
          return `${props.row.province}-${props.row.city}-${props.row.county}`;
        }
      },
      {
        prop: "staffName",
        label: "对接的招商专员",
        width: 150
      },
      {
        prop: "id",
        label: "客户编码",
        width: 150
      }
    ]);
    const loading = ref(false);
    const tableData = ref([]);
    const time = ref([]);

    function handleClick(type, row) {
      if (type == "message") {
        router.push({
          name: "groupInvestmentCustomerDetail",
          query: {
            hideTab: 1,
            type: "view",
            id: row.id,
            potentialCustomerId: row.potentialCustomerId
          }
        });
      } else if (type == "agreement") {
        router.push({
          name: "groupInvestmentFranchiseAgreement",
          query: {
            id: row.id
          }
        });
      } else if (type == "fee") {
        // 创建商场
        router.push({
          name: "groupInvestmentCustomerFeeListMall",
          query: {
            id: row.id
          }
        });
      }
    }

    function search() {
      const params = {
        pageNo: 1,
        pageSize: 200,
        orgNo: orgNo.value,
        orderDescs: [
          {
            col: "create_dt",
            desc: true
          }
        ]
      };
      if (time.value && time.value.length == 2) {
        params.joinDateStart = moment(time.value[0]).format(
          "YYYY-MM-DD HH:mm:ss"
        );
        params.joinDateEnd = moment(time.value[1]).format(
          "YYYY-MM-DD HH:mm:ss"
        );
      }
      delete params.time;
      loading.value = true;
      investment
        .dealerPageFindByCriteria(params)
        .then(res => {
          tableData.value = res.data.records;
        })
        .finally(() => {
          loading.value = false;
        });
    }
    onMounted(async () => {
      search();
    });
    return {
      time,
      tableHeader,
      tableData,
      loading,
      investmentChannels,
      search,
      handleClick
    };
  }
});
</script>
<style lang="scss" scoped>
.searchBar {
  display: flex;
}
::v-deep .el-col {
  margin-bottom: 20px;
}
</style>
