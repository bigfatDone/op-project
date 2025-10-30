<template>
  <div class="sample-info">
    <div class="buttonSection">
      <el-row :gutter="10">
        <el-col :span="4">
          <el-select
            v-if="dialogType === 2"
            style="width:100%;"
            v-model="sampleListsParams.querys.status"
            placeholder="样品状态"
            @change="handleStatusChange"
          >
            <el-option label="已上架" value="已上架"> </el-option>
            <el-option label="未上架" value="未上架"> </el-option>
            <el-option label="已下架" value="已下架"> </el-option>
          </el-select>
        </el-col>
        <el-col :span="8">
          <el-input
            style="width:100%;"
            v-model="sampleListsParams.querys.self_contract_no"
            clearable
            placeholder="输入工厂合同自编号精确查询"
          >
          </el-input>
        </el-col>
        <el-col :span="8">
          <el-input
            style="width:100%;"
            v-model="sampleListsParams.querys.designer"
            clearable
            placeholder="样品设计师姓名关键字"
          >
          </el-input>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="viewSample()">搜索</el-button>
          <el-button
            :disabled="sampleListsParams.querys.status === '已上架'"
            v-if="dialogType === 2 && !isMtds"
            type="primary"
            @click="upAndDownSample('已上架')"
            >上架</el-button
          >
          <el-button
            :disabled="sampleListsParams.querys.status !== '已上架'"
            v-if="dialogType === 2 && !isMtds"
            type="primary"
            @click="upAndDownSample('已下架')"
            >下架</el-button
          >
        </el-col>
      </el-row>
    </div>
    <op-table
      :loading="loading"
      :data="sampleListsData"
      @selection-change="selectedSample"
    >
      <op-column type="selection" width="50" v-if="!isMtds && dialogType === 2">
      </op-column>
      <template v-for="item in sampleInfoAttr">
        <op-column
          v-if="(isMtds && item.type !== 'notMtds') || !isMtds"
          :key="item.prop"
          :label="item.label"
          :prop="item.prop"
          :width="item.width"
        >
        </op-column>
      </template>
      <op-column fixed="right" label="操作" width="200" v-if="!isMtds">
        <template slot-scope="scope">
          <el-button type="text" @click="goMtds(scope.row, 'order')"
            >查看订单
          </el-button>
          <el-button type="text" @click="goMtds(scope.row, 'logistics')"
            >查看物流
          </el-button>
        </template>
      </op-column>
    </op-table>
    <el-pagination
      style="text-align: right;"
      @size-change="viewSample()"
      @current-change="viewSample()"
      :current-page.sync="sampleListsParams.pageBean.pageNo"
      :page-sizes="[10, 20, 50, 100, 200, 300]"
      :page-size.sync="sampleListsParams.pageBean.pageSize"
      :total="sampleListsParams.pageBean.total"
      layout="total, sizes, prev, pager, next, jumper"
      class="pagination"
    ></el-pagination>
  </div>
</template>
<script>
export default {
  name: "smaple-info",
  props: {
    isMtds: {
      type: Boolean,
      default: false
    },
    dialogType: {
      type: Number,
      default: 1
    },
    shopId: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      // 样品信息
      sampleListsData: [],
      sampleListsParams: {
        pageBean: {
          page: 1,
          pageSize: 10,
          total: 0
        },
        querys: {
          shop_id: "",
          status: "已上架",
          designer: "",
          self_contract_no: ""
        }
      },
      loading: false,
      sampleInfoAttr: [
        {
          label: "主合同号",
          prop: "mainContractNo",
          width: 120
        },
        {
          label: "工厂合同自编号",
          prop: "selfContractNo",
          width: 120
        },
        {
          label: "状态",
          prop: "status",
          width: 120
        },
        {
          label: "空间产品",
          prop: "spaceProduct",
          width: 120
        },
        {
          label: "样品设计师",
          prop: "designer",
          width: 120
        },
        {
          label: "样品设计师传单时间",
          prop: "flyerDt",
          width: 150
        },
        {
          label: "结算价（元）",
          prop: "settlePrice",
          width: 120,
          type: "notMtds"
        },
        {
          label: "审价扣款时间",
          prop: "debitDt",
          width: 120
        },
        {
          label: "排期时间",
          prop: "scheduleDt",
          width: 120
        },
        {
          label: "消息内容",
          prop: "orderInfo",
          width: 120
        },
        {
          label: "操作上架时间",
          prop: "shelvesDt",
          width: 120
        },
        {
          label: "操作上架人",
          prop: "shelvesName",
          width: 120
        },
        {
          label: "最后更新时间",
          prop: "updateDt",
          width: 120
        },
        {
          label: "最后更新人",
          prop: "updateName",
          width: 120
        }
      ]
    };
  },
  mounted() {
    this.viewSample();
  },
  methods: {
    /* 样品信息 */
    // 切换样品状态搜索条件
    handleStatusChange(val) {
      if (val) {
        this.viewSample();
      }
    },
    // 查看样品信息
    viewSample() {
      this.shopInfoDialogLoading = true;
      let params = [
        {
          property: "shop_id",
          value: "",
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        },
        {
          property: "status",
          value: "",
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        },
        {
          property: "designer",
          value: "",
          group: "main",
          operation: "LIKE",
          relation: "AND"
        },
        {
          property: "self_contract_no",
          value: "",
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        }
      ];
      this.sampleListsParams.querys.shop_id = this.shopId;
      let querys = [];
      for (const queryProperty in this.sampleListsParams.querys) {
        params.forEach(element => {
          if (
            element.property === queryProperty &&
            this.sampleListsParams.querys[queryProperty] !== ""
          ) {
            element.value = this.sampleListsParams.querys[queryProperty];
            querys.push(element);
          }
        });
      }
      this.loading = true;
      this.$store
        .dispatch("yiguiShopSample/viewSample", {
          ...this.sampleListsParams,
          querys
        })
        .then(res => {
          if (res.status === 200 && res.data.data.rows) {
            this.shopInfoDialogLoading = false;
            this.sampleListsData = res.data.data.rows;
            this.sampleListsParams.pageBean.total = res.data.data.total;
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    // 选择样品信息
    selectedSample(val) {
      this.selectedSampleLists = val;
    },
    // 查看订单查看物流跳转到MTDS
    goMtds(row, type) {
      let url = "";
      if (type === "order") {
        url = `${process.env.VUE_APP_MTDS}#/child/microapp-handbill/view-order/create-retail-order/${row.orderId}?orderId=${row.orderId}&method=view`;
      } else if (type === "logistics") {
        url = `${process.env.VUE_APP_MTDS}#/logistics-progress-query?orderSelfNum=${row.selfContractNo}`;
      }
      window.open(url);
    },
    upAndDownSample(status) {
      this.$confirm("确定继续当前操作?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          let params = [];
          this.selectedSampleLists.forEach(item => {
            let obj = {
              status: status,
              id: item.id
            };
            params.push(obj);
          });
          this.$store
            .dispatch("yiguiShopSample/sampleUpdate", params)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                this.$message({
                  type: "success",
                  message: "操作成功!"
                });
                this.viewSample();
              }
            });
        })
        .catch();
    }
  }
};
</script>
<style lang="scss" scoped>
.buttonSection {
  margin-bottom: 1em;
}
</style>
<style lang="scss">
.assp-attr {
  background-color: #fdebd3 !important;
}
</style>
