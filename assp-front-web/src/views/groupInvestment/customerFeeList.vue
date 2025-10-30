<template>
  <div>
    <!-- 搜索表单 -->
    <el-form label-position="right" label-width="100px" size="small">
      <el-row :gutter="20" type="flex" style="margin-top: 5px;flex-wrap: wrap;">
        <el-col :span="4">
          <!-- 所属事业部 -->
          <el-select
            style="width:100%;"
            :clearable="hasGroupInvestmentAdmin()"
            placeholder="所属事业部"
            filterable
            v-model="searchParams.belongMarketClassify"
          >
            <el-option
              v-for="item of belongClassifyList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <!-- 费用类型 -->
          <el-select
            style="width:100%;"
            clearable
            placeholder="费用类型"
            v-model="searchParams.feeType"
            @change="searchParams.feeName = ''"
          >
            <el-option
              v-for="item of feeTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <!-- 费用名称 -->
          <el-select
            style="width:100%;"
            clearable
            placeholder="费用名称"
            v-model="searchParams.feeName"
          >
            <el-option
              v-for="name in feeNames[searchParams.feeType]"
              :key="name"
              :label="name"
              :value="name"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <!-- 招商渠道 -->
          <el-select
            style="width:100%;"
            clearable
            placeholder="招商渠道"
            v-model="searchParams.channel"
          >
            <el-option
              v-for="item of investmentChannels"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="8">
          <el-row :gutter="10">
            <el-col :span="8">
              <!-- 所属省份 -->
              <el-select
                style="width: 100%;"
                v-model="searchParams.intendedProvinceCode"
                placeholder="所属省份"
                @change="val => regoinChange(val, 'province')"
                clearable
                filterable
              >
                <el-option
                  v-for="item in optionsList.province"
                  :key="item.id"
                  :label="item.name"
                  :value="item.code"
                >
                </el-option>
              </el-select>
            </el-col>
            <el-col :span="8">
              <!-- 所属地级市 -->
              <el-select
                style="width: 100%;"
                v-model="searchParams.intendedCityCode"
                placeholder="所属地级市"
                @change="val => regoinChange(val, 'town')"
                clearable
                filterable
              >
                <el-option
                  v-for="item in optionsList.town"
                  :key="item.id"
                  :label="item.name"
                  :value="item.code"
                >
                </el-option>
              </el-select>
            </el-col>
            <el-col :span="8">
              <!-- 所属县级 -->
              <el-select
                style="width: 100%;"
                v-model="searchParams.intendedCountyCode"
                placeholder="所属县级"
                @change="val => regoinChange(val, 'district')"
                clearable
                filterable
              >
                <el-option
                  v-for="item in optionsList.district"
                  :key="item.id"
                  :label="item.name"
                  :value="item.code"
                >
                </el-option>
              </el-select>
            </el-col>
          </el-row>
        </el-col>
        <el-col :span="5">
          <!-- 创建时间 -->
          <el-date-picker
            v-model="searchParams.time"
            style="width:100%;"
            type="daterange"
            value-format="timestamp"
            range-separator="至"
            start-placeholder="创建时间开始日期"
            end-placeholder="创建时间结束日期"
          >
          </el-date-picker>
        </el-col>
        <el-col :span="5">
          <!-- 客户姓名/手机 -->
          <el-input
            size="small"
            clearable
            placeholder="输入客户姓名/客户手机号码/客户身份证号码搜索"
            v-model="searchParams.customerKeyWord"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <!-- 客户编码 -->
          <el-input
            size="small"
            clearable
            placeholder="输入客户编码搜索"
            v-model="searchParams.potentialCustomerId"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <!-- 费用编号 -->
          <el-input
            size="small"
            clearable
            placeholder="输入费用编号关键词搜索"
            v-model="searchParams.id"
          ></el-input>
        </el-col>
        <el-col :span="2">
          <el-button
            size="small"
            icon="el-icon-search"
            type="primary"
            @click="search(true)"
          >
            搜索
          </el-button>
        </el-col>
      </el-row>
    </el-form>
    <!-- 表格 -->
    <div>
      <op-table :data="tableData" v-loading="loading">
        <op-column prop="index" label="序号" width="50" />
        <op-column prop="businessId" label="客户编码" width="160" />
        <op-column prop="customerName" label="客户姓名" />
        <op-column prop="customerMobile" label="客户手机号码" width="120" />
        <op-column prop="idCard" label="客户身份证号码" width="160" />
        <op-column label="费用类型">
          <template slot-scope="scope">
            {{ translateFeeType(scope.row.feeType) }}
          </template>
        </op-column>
        <op-column prop="feeName" label="费用名称" width="120" />
        <op-column label="流程状态" width="100">
          <template slot-scope="scope">
            {{ translateProcessStatus(scope.row.processStatus) }}
          </template>
        </op-column>
        <op-column prop="totalAmount" label="金额(元)" />
        <op-column label="付款状态" width="100">
          <template slot-scope="scope">
            {{ translatePaymentStatus(scope.row.paymentStatus) }}
          </template>
        </op-column>
        <op-column label="付款时间" width="150">
          <template slot-scope="scope">
            {{ formatDate(scope.row.paymentTime) }}
          </template>
        </op-column>
        <op-column
          prop="belongMarketClassifyName"
          label="所属事业部"
          width="150"
        />
        <op-column prop="channel" label="招商渠道">
          <template slot-scope="scope">
            {{ translateChannel(scope.row.channel) }}
          </template>
        </op-column>
        <op-column prop="province" label="所属省份" width="120" />
        <op-column prop="city" label="所属地级市" width="120" />
        <op-column prop="county" label="所属县级" width="120" />
        <op-column label="流程结束时间" width="150">
          <template slot-scope="scope">
            {{ formatDate(scope.row.processEndTime) }}
          </template>
        </op-column>
        <op-column label="申请日期" width="180">
          <template slot-scope="scope">
            {{ formatDate(scope.row.applyDate, "YYYY-MM-DD") }}
          </template>
        </op-column>
        <op-column prop="applicantName" label="申请人" />
        <op-column prop="documentNo" label="OA单据号" width="150" />
        <op-column prop="id" label="费用编号" width="180" />
        <op-column label="收据/支付凭证" width="120" fixed="right">
          <template slot-scope="scope">
            <div v-if="scope.row.receiptUrl || scope.row.bankReceiptUrl">
              <el-button
                type="text"
                size="small"
                @click="handleClick('preview', scope.row)"
                >预览</el-button
              >
              <el-button
                type="text"
                size="small"
                @click="handleClick('download', scope.row)"
                >下载</el-button
              >
            </div>
          </template>
        </op-column>
        <op-column label="操作" width="100" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              v-if="scope.row.documentUrl"
              @click="handleClick('view', scope.row)"
              >查看</el-button
            >
          </template>
        </op-column>
      </op-table>
      <!-- 分页 -->
      <el-pagination
        @size-change="search"
        @current-change="search"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        style="text-align: right;"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <payment-voucher ref="paymentVoucher" />
  </div>
</template>

<script>
import { defineComponent, ref, onMounted, watch, computed } from "vue-demi";
import investment from "@/api/investment";
import uc from "@/api/uc";
import moment from "moment";
import { useClassify } from "@/views/groupInvestment/composables/useClassify";
import { investmentChannels, feeTypes, feeNames } from "./constract/dic";
import PaymentVoucher from "./components/PaymentVoucher.vue";

export default defineComponent({
  name: "customerFeeList",
  components: {
    PaymentVoucher
  },
  setup() {
    const loading = ref(false);
    const tableData = ref([]);
    const paymentVoucher = ref(null);
    const searchParams = ref({
      belongMarketClassify: "",
      feeType: "",
      feeName: "",
      channel: "",
      intendedProvinceCode: "",
      intendedCityCode: "",
      intendedCountyCode: "",
      time: [],
      customerKeyWord: "",
      id: "",
      potentialCustomerId: ""
    });
    const pageParams = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    });
    const optionsList = ref({
      province: [],
      town: [],
      district: []
    });
    const { belongClassifyList, hasGroupInvestmentAdmin } = useClassify();
    watch(
      () => belongClassifyList.value,
      val => {
        if (belongClassifyList.value.length && !hasGroupInvestmentAdmin()) {
          searchParams.value.belongMarketClassify =
            belongClassifyList.value[0].value;
        }
        if (belongClassifyList.value.length) {
          search();
        }
      },
      {
        immediate: true
      }
    );
    async function getRegoin(val) {
      const res = await uc.getRegionListByPid({ regionPid: val });
      if (res.status) {
        return res.data;
      }
      return [];
    }
    async function regoinChange(val, type) {
      if (val && ["province", "town"].includes(type)) {
        optionsList.value[
          type == "province" ? "town" : "district"
        ] = await getRegoin(val);
      }
    }
    const handleClick = (type, data) => {
      console.log(type, data);
      if (type === "view") {
        //data.documentUrl为固定格式地址，需要拼接固定值“&SystemCode=orgurl”来获取登录状态
        window.open(data.documentUrl + "&SystemCode=orgurl", "_blank");
      } else {
        paymentVoucher.value.openDialog(type, data);
      }
    };

    const search = async (isReset = false) => {
      if (isReset) {
        pageParams.value.pageNo = 1;
      }
      loading.value = true;
      try {
        const params = {
          pageNo: pageParams.value.pageNo,
          pageSize: pageParams.value.pageSize
        };
        for (let key in searchParams.value) {
          if (key !== "time" && searchParams.value[key]) {
            params[key] = searchParams.value[key];
          }
        }
        if (searchParams.time && searchParams.time.length === 2) {
          params.applyDateStart = searchParams.time[0];
          params.applyDateEnd = searchParams.time[1];
        }
        const res = await investment.feeOrderList(params);
        tableData.value = res.data.records.map((item, index) => ({
          ...item,
          index:
            (pageParams.value.pageNo - 1) * pageParams.value.pageSize +
            index +
            1
        }));
        pageParams.value.total = res.data.total;
      } catch (error) {
        console.error("搜索失败", error);
      } finally {
        loading.value = false;
      }
    };

    const translateProcessStatus = status => {
      const statusMap = {
        NOT_STARTED: "未发起",
        RUNNING: "运行中",
        END: "结束",
        DELETED: "删除"
      };
      return statusMap[status] || status;
    };

    const translatePaymentStatus = status => {
      const statusMap = {
        REFUNDING: "待付款",
        REFUND_COMPLETE: "已付款"
      };
      return statusMap[status] || status;
    };

    const translateFeeType = type => {
      const item = feeTypes.find(item => item.value === type);
      return item ? item.label : type;
    };

    const translateChannel = type => {
      const item = investmentChannels.find(item => item.value === type);
      return item ? item.label : type;
    };

    const formatDate = (date, formatType) => {
      return date
        ? moment(date).format(formatType || "YYYY-MM-DD HH:mm:ss")
        : "";
    };

    onMounted(async () => {
      if (belongClassifyList.value.length) {
        search();
      }
      optionsList.value.province = await getRegoin(1);
    });

    return {
      loading,
      tableData,
      paymentVoucher,
      searchParams,
      pageParams,
      belongClassifyList,
      hasGroupInvestmentAdmin,
      optionsList,
      investmentChannels,
      feeTypes,
      feeNames,
      regoinChange,
      handleClick,
      search,
      translateProcessStatus,
      translatePaymentStatus,
      translateFeeType,
      translateChannel,
      formatDate
    };
  }
});
</script>

<style scoped>
.searchBar {
  display: flex;
}
::v-deep .el-col {
  margin-bottom: 10px;
}
::v-deep .el-form-item {
  margin-top: 0px;
}
</style>
