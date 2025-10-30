<template>
  <div class="acticity-list" >
    <el-container v-loading="loading">
      <el-header>
        <el-row :gutter="10">
          <el-col :span="4">
            <el-input
              v-model="searchParams.contractNo"
              clearable
              placeholder="单号精确查询"
            ></el-input>
          </el-col>
          <el-col :span="4">
            <el-input
              v-model="searchParams.orgCode"
              clearable
              placeholder="组织编码精确查询"
            ></el-input>
          </el-col>
          <el-col :span="4">
            <el-input
              v-model="searchParams.marketName"
              clearable
              placeholder="商场名称模糊查询"
            ></el-input>
          </el-col>
          <el-col :span="4">
            <el-input
              v-model="searchParams.productCode"
              clearable
              placeholder="产品编码精确查询"
            ></el-input>
          </el-col>
          <el-col :span="4">
            <el-input
              v-model="searchParams.productName"
              clearable
              placeholder="产品名称模糊查询"
            ></el-input>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="search">查询</el-button>
          </el-col>
        </el-row>
      </el-header>
      <el-container>
        <el-main>
          <el-table
            @selection-change="handleSelectionChange"
            :data="tableData"
            :row-key="getRowKey"
            :maxHeight="400"
          >
            <el-table-column
              type="selection"
              :reserve-selection="true"
            ></el-table-column>
            <el-table-column
              v-for="column in tableHeader"
              :key="column.prop"
              :width="column.width"
              :label="column.label"
              :prop="column.prop"
            ></el-table-column>
          </el-table>
        </el-main>
        <el-aside width="250px">
          <div>已选</div>
          <el-tag
            :key="tag.contractNo"
            v-for="(tag, index) in selectedList"
            type="warning"
            closable
            style="margin: 5px;"
            @close="handleTagClose(index)"
          >
            {{ tag.contractNo }}
          </el-tag>
        </el-aside>
      </el-container>
      <el-footer>
        <el-pagination
          @size-change="search()"
          @current-change="search()"
          :current-page.sync="pageParams.pageNo"
          :page-sizes="[10, 20, 50, 100, 200, 300]"
          :page-size.sync="pageParams.pageSize"
          :total="pageParams.total"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
        ></el-pagination>
      </el-footer>
      <div class="dialog-footer">
        <el-button @click="cancelMsg()">取消</el-button>
        <el-button @click="saveMsg()" type="primary">确认</el-button>
      </div>
    </el-container>
  </div>
</template>
<script>
import { Message } from "element-ui";


import flowCenter from "@/api/flowCenter";

import { computed, defineComponent, onMounted, ref } from "vue-demi";
export default defineComponent({
  name: "StatList",
  setup(props) {

    // 搜索逻辑
    const activeId = ref("");
    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });
    const searchParams = ref({
      contractNo: "",
      orgCode: "",
      marketName: "",
      productCode: "",
      productName: ""
    });

    /**
     * 搜索明细数据
     */
    function search() {
      const params = {
        ...searchParams.value,
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize
      };
      loading.value = true;
      flowCenter
        .getStandardOrder(params)
        .then(res => {
          tableData.value = res.data.rows;
          pageParams.value.total = res.data.total;
        })
        .finally(() => {
          loading.value = false;
        });
    }

    // 列表数据逻辑
    const loading = ref(false);
    const tableHeader = ref([
      {
        label: "工厂合同自编号",
        prop: "contractNo",
        width: 400
      },
      {
        label: "产品名称",
        prop: "productName"
      },
      {
        label: "产品编码",
        prop: "productCode"
      },
      {
        label: "下单每台结算金额(元)",
        prop: "unitPrice"
      },
      {
        label: "下单数量",
        prop: "quantity"
      },
      {
        label: "下单结算金额(元)",
        prop: "amount"
      }
    ]);
    const tableData = ref([]);

    const selectedList = ref([]);
    const handleSelectionChange = val => {
      selectedList.value = val;
    };

    // 获取行的唯一标识
    function getRowKey(row) {
      return row.contractNo;
    }
    function handleTagClose(index) {
      selectedList.value.splice(index, 1);
    }
    function cancelMsg() {
      window.parent.postMessage(
        {
          list: [],
          type: "cancal"
        },
        "*"
      );
    }
    function saveMsg() {
      if (!selectedList.value.length) {
        Message.warning("请选择标准品订单");
        return;
      }
      window.parent.postMessage(
        {
          list: selectedList.value,
          type: "save"
        },
        "*"
      );
    }
    onMounted(() => {
      setTimeout(() => {
        search();
      }, 500);
    });

    return {
      activeId,
      loading,
      getRowKey,

      searchParams,
      pageParams,
      search,

      selectedList,
      handleSelectionChange,
      handleTagClose,
      cancelMsg,
      saveMsg,

      tableData,
      tableHeader
    };
  },
  created() {
    this.activeId = this.$route.query.activeId;
  }
});
</script>
<style lang="scss" scoped>
.dialog-footer {
  text-align: center;
}
::v-deep .el-col {
  margin-bottom: 20px;
}
</style>
