<template>
  <el-dialog
    :visible.sync="visible"
    title="批量分配席位"
    width="1000px"
    @close="handleClose"
    @open="handleOpen"
  >
    <div class="dialog-content">
      <div class="table-header">
        <div class="selected-info">
          <el-tooltip placement="top">
            <div slot="content">
              <div>已拥有飞书席位的用户（含其他组织分配）不在此界面显示</div>
            </div>
            <i
              class="el-icon-info"
              style="padding-right: 5px;cursor: pointer;"
            />
          </el-tooltip>
          <span>已选择 {{ multipleSelection.length }} 项</span>
          <el-button
            v-if="multipleSelection.length > 0"
            size="small"
            @click="clearAllSelection"
            style="margin-left: 10px;"
          >
            清空选择
          </el-button>
        </div>
        <div class="search-wrap">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入手机号搜索"
            size="small"
            style="width: 250px;"
            @keyup.enter="handleSearch"
          >
            <el-button
              slot="append"
              icon="el-icon-search"
              @click="handleSearch"
            ></el-button>
          </el-input>
        </div>
      </div>

      <el-table
        :data="tableData"
        class="batch-table"
        :max-height="400"
        ref="batchTable"
        @selection-change="handleSelectionChange"
        :row-key="getRowKey"
        v-loading="loading"
      >
        <el-table-column type="selection" width="55" reserve-selection />
        <el-table-column
          v-for="column in tableHeader"
          :key="column.prop"
          :width="column.width"
          :label="column.label"
          :prop="column.prop"
        >
        </el-table-column>
      </el-table>

      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page.sync="pageInfo.pageNo"
        :page-size.sync="pageInfo.pageSize"
        :total="pageInfo.total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      />
      <el-form :model="form" class="form-wrap">
        <el-form-item label="分配飞书席位" required>
          <el-select v-model="form.seatType" placeholder="请选择飞书席位">
            <el-option
              v-for="item in props.seatOptions"
              :key="item.value"
              :label="`${item.label} (剩余席位: ${item.left})`"
              :value="item.value"
            >
              <span>{{ item.label }}</span>
              <span style="color: #999; font-size: 12px;">
                （剩余席位：{{ item.left }}）
              </span>
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleConfirm">
        确定分配
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { defineComponent, ref, watch, nextTick } from "vue-demi";
import { Loading, MessageBox, Message } from "element-ui";
import fsSeat from "@/api/fsSeat";

export default defineComponent({
  props: {
    visible: Boolean,
    seatOptions: Array,
    orgId: [String, Number] // 组织ID，用于获取数据
  },
  emits: ["update:visible", "confirm"],
  setup(props, { emit }) {
    const form = ref({
      seatType: ""
    });

    const searchForm = ref({
      keyword: ""
    });

    const pageInfo = ref({
      pageNo: 1,
      pageSize: 10,
      total: 0
    });

    const tableData = ref([]);
    const batchTable = ref(null);
    // 全局选中状态管理
    const multipleSelection = ref([]);
    const loading = ref(false);
    const tableHeader = ref([
      { prop: "userName", label: "姓名" },
      { prop: "mobile", label: "手机号" },
      { prop: "account", label: "工号" },
      { prop: "departmentName", label: "部门" },
      { prop: "positionName", label: "岗位类型" }
    ]);

    // 获取行的唯一标识
    function getRowKey(row) {
      return row.mainUserId;
    }

    // 处理表格选中状态变化
    function handleSelectionChange(selection) {
      multipleSelection.value = selection;
    }

    // 清空所有选择
    function clearAllSelection() {
      batchTable.value.clearSelection();
    }

    // 获取表格数据
    async function getTableData() {
      loading.value = true;
      const params = {
        mobile: searchForm.value.keyword,
        orgId: props.orgId,
        pageNo: pageInfo.value.pageNo,
        pageSize: pageInfo.value.pageSize
      };
      fsSeat
        .getNotAllocation(params)
        .then(res => {
          console.log(res);
          tableData.value = res.records;
          pageInfo.value.total = res.total;
        })
        .finally(() => {
          loading.value = false;
        });
    }

    // 分页处理
    function handleSizeChange(size) {
      pageInfo.value.pageSize = size;
      pageInfo.value.pageNo = 1;
      getTableData();
    }

    function handleCurrentChange(page) {
      pageInfo.value.pageNo = page;
      getTableData();
    }

    // 搜索处理
    function handleSearch() {
      pageInfo.value.pageNo = 1;
      getTableData();
    }

    // 弹框打开时
    function handleOpen() {
      // 重置表单和分页
      form.value.seatType = "";
      pageInfo.value.pageNo = 1;
      searchForm.value.keyword = "";

      // 清空选中状态
      multipleSelection.value = [];

      // 获取数据
      getTableData();
    }

    function handleClose() {
      clearAllSelection();
      emit("update:visible", false);
    }

    async function handleConfirm() {
      let isEnough = true;
      let mainUserIdList = [],
        assigns = [],
        noAssigns = [];
      if (!form.value.seatType) {
        MessageBox.alert("请选择飞书席位", "提示", {
          confirmButtonText: "确定",
          type: "warning"
        });
        return;
      }

      if (multipleSelection.value.length === 0) {
        MessageBox.alert("请选择要分配席位的人员", "提示", {
          confirmButtonText: "确定",
          type: "warning"
        });
        return;
      }
      const left = props.seatOptions.find(
        item => item.value === form.value.seatType
      ).left;
      multipleSelection.value.forEach((row, index) => {
        if (index + 1 <= left) {
          mainUserIdList.push(row.mainUserId);
          assigns.push(row);
        } else {
          isEnough = false;
          noAssigns.push(row);
        }
      });
      if (mainUserIdList.length === 0) {
        emit("confirm", {
          type: "toStart",
          assigns: assigns,
          noAssigns: noAssigns
        });
        return;
      }
      const params = {
        orgId: props.orgId,
        seatVersion: form.value.seatType,
        mainUserIdList
      };
      const res = await fsSeat.getAllocation(params);
      if (res.status && isEnough) {
        Message.success("分配成功");
        emit("confirm", {
          type: "page"
        });
      } else if (res.status && !isEnough) {
        emit("confirm", {
          type: "toStart",
          assigns: assigns,
          noAssigns: noAssigns
        });
      }
      handleClose();
    }
    return {
      props,
      form,
      searchForm,
      pageInfo,
      tableData,
      tableHeader,
      batchTable,
      getRowKey,
      handleSelectionChange,
      multipleSelection,
      clearAllSelection,
      getTableData,
      handleSizeChange,
      handleCurrentChange,
      handleSearch,
      handleOpen,
      handleClose,
      handleConfirm,
      loading
    };
  }
});
</script>

<style scoped lang="scss">
.dialog-content {
  .form-wrap {
    margin-top: 20px;
    padding-top: 15px;
    border-top: 1px solid #ebeef5;

    :deep(.el-form-item) {
      margin-bottom: 16px;
    }
  }

  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;

    .selected-info {
      color: #409eff;
      font-size: 14px;
      display: flex;
      align-items: center;
    }

    .search-wrap {
      display: flex;
      align-items: center;
    }
  }

  .batch-table {
    margin-bottom: 16px;
  }

  .pagination {
    text-align: right;
  }
}

.dialog-footer {
  text-align: right;
}
</style>
