<template>
  <div>
    <el-dialog
      title="请选择受益/承担部门"
      :visible.sync="visiable"
      destroy-on-close
    >
      <el-input
        style="width: 300px;padding-bottom: 10px"
        clearable
        type="text"
        v-model="params.fName"
        placeholder="请输入名称关键字"
      >
        <el-button
          slot="append"
          size="mini"
          type="primary"
          @click="keyWordSearch()"
        >
          搜索
        </el-button>
      </el-input>
      <div class="list-container">
        <op-table
          ref="k3table"
          :data="tableData"
          :maxHeight="400"
          :loading="loading"
          table-id="k3List"
          :header="tableHeader"
          highlight-current-row
        >
          <el-table-column label="" width="35">
            <template slot-scope="scope">
              <el-radio class="radio" v-model="selected" :label="scope.row"
                >&nbsp;</el-radio
              >
            </template>
          </el-table-column>
          <op-column
            v-for="column in tableHeader"
            :header-tooltip="column.headerTooltip"
            :key="column.key"
            :type="column.type"
            :width="column.width"
            :template="column.template"
            :min-width="column.minWidth"
            :label="column.name"
            :prop="column.key"
            :fixed="column.fixed"
            :hidden="column.hidden"
          >
          </op-column>
        </op-table>
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page.sync="params.pageNo"
          :page-sizes="[5, 10, 20]"
          :page-size.sync="params.pageSize"
          class="pagination"
          layout="prev, slot, next"
          prev-text="上一页"
          next-text="下一页"
        ></el-pagination>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="visiable = false">取 消</el-button>
        <el-button type="primary" @click="handleSelect">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, watch } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";
import { useRouter } from "@/hooks/useVueApi";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";

export default defineComponent({
  props: {
    detailData: {
      type: Object,
      default: () => {}
    }
  },
  setup(props, { emit }) {
    console.log(props.detailData);
    const { $refs } = proxyGetCurrentInstance();
    const visiable = ref(false);
    const params = ref({
      pageNo: 1,
      pageSize: 5,
      fName: ""
    });
    const k3table = ref(null);
    const tableData = ref([]);
    const tableHeader = [
      { name: "序号", type: "index", width: 50 },
      { name: "收益承担部门名称", key: "fName" },
      { name: "收益承担部门编码", key: "fNumber" },
      { name: "收益承担部门组织名称", key: "fUseOrgIdFName" },
      { name: "收益承担部门组织编码", key: "fUseOrgIdFNumber" }
    ];
    const loading = ref(false);
    const selected = ref("");

    const openDialog = () => {
      visiable.value = true;
      // search();
    };
    const handleSelect = () => {
      emit("getData", selected.value);
      visiable.value = false;
    };
    const handleSizeChange = val => {
      params.value.pageNo = 1;
      params.value.pageSize = val;
      search();
    };
    const handleCurrentChange = val => {
      params.value.pageNo = val;
      search();
    };
    const keyWordSearch = () => {
      params.value.pageNo = 1;
      search();
    };
    const search = () => {
      loading.value = true;
      consumerSalesService
        .getAcctEnableList(params.value)
        .then(res => {
          console.log(res);
          if (res.status === 200 && res.data.status) {
            tableData.value = res.data.data;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };

    return {
      visiable,
      params,
      k3table,
      tableHeader,
      tableData,
      loading,
      selected,
      openDialog,
      handleSelect,
      search,
      handleSizeChange,
      handleCurrentChange,
      keyWordSearch
    };
  }
});
</script>

<style lang="scss" scoped>
.pagination {
  text-align: right;
}
</style>
