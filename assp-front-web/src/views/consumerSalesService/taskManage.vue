<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10">
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.orderTitle"
            placeholder="请输入标题关键字"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.orderNo"
            placeholder="请输入单号精确查询"
          ></el-input>
        </el-col>

        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.businessName"
            placeholder="请输入待处理人姓名关键字"
          ></el-input>
        </el-col>
        <el-col :lg="8" :xl="6">
          <el-date-picker
            class="datePick"
            v-model="installTimes"
            value-format="timestamp"
            type="daterange"
            range-separator="至"
            start-placeholder="更新时间起"
            end-placeholder="更新时间止"
            @change="selectedExpectTime"
          >
          </el-date-picker>
        </el-col>
      </el-row>
      <el-row type="flex" justify="space-around" class="allChangeSection">
        <el-col>
          <span class="allChangeText">批量更改：</span>
          <el-switch v-model="isAll" active-text="打开" inactive-text="关闭">
          </el-switch>
          <el-button
            class="allChangeButton"
            type="primary"
            v-if="hasPermission('batchChangeHandler', 'ASSP_CS')"
            :disabled="taskIdsAll.length === 0 || !isAll"
            @click="changeHandler()"
            >批量更改
          </el-button>
        </el-col>
        <el-col style="text-align: right;">
          <el-button type="primary" @click="search()">搜索</el-button>
        </el-col>
      </el-row>
    </div>
    <div class="list-container">
      <op-table
        :data="tableData"
        :loading="loading"
        ref="multipleTableRef"
        @select="handleSelectionChange"
        @select-all="handleSelectionChange"
      >
        <op-column
          v-for="column in tableHeader"
          :key="column.id"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :hidden="column.hidden"
        ></op-column>
        <op-column fixed="right" label="操作" width="140" initDisplayedColumn>
          <template slot-scope="scope">
            <el-button
              :disabled="scope.row.status === '-1'"
              type="text"
              v-if="hasPermission('changeHandler', 'ASSP_CS')"
              @click="changeHandler(scope.row)"
              >更改执行人
            </el-button>
            <el-button
              :disabled="scope.row.status === '-1'"
              type="text"
              v-if="hasPermission('removeTask', 'ASSP_CS')"
              @click="isableRemove(scope.row)"
              >删除任务
            </el-button>
          </template>
        </op-column>
      </op-table>
      <el-pagination
        @size-change="search('changePage')"
        @current-change="search('changePage')"
        :current-page.sync="marketParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="marketParams.pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>

      <changeTaskHandlerDialog
        :changeTaskHandlerDialogVisible.sync="changeTaskHandlerDialogVisible"
        :taskIds="taskIds"
        :search="search"
      ></changeTaskHandlerDialog>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, watch } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";
import { useRouter } from "@/hooks/useVueApi";
import { Message, MessageBox } from "element-ui";
import changeTaskHandlerDialog from "@/views/consumerSalesService/components/changeTaskHandlerDialog";
import Permission from "@/mixins/permission";

export default defineComponent({
  name: "integralRecord",
  mixins: [Permission],
  components: { changeTaskHandlerDialog },
  props: {
    id: {
      type: String,
      default: ""
    }
  },
  setup(props) {
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1,
      startTime: null,
      endTime: null,
      orderTitle: "",
      businessName: "",
      orderNo: ""
    });

    const total = ref(0);
    const router = useRouter();
    const tableData = ref([]);
    const tableHeader = [
      {
        name: "",
        type: "selection",
        hidden: true
      },
      {
        name: "序号",
        type: "index"
      },
      { name: "单号", width: 250, key: "orderNo" },
      { name: "标题", key: "orderTitle" },
      {
        name: "当前节点名称",
        width: 160,
        key: "upgradeType",
        template: (h, props) => {
          return h("span", {}, translateUpgradeType(props.row.upgradeType));
        }
      },
      { name: "待处理人", width: 160, key: "businessName" },
      {
        name: "任务到达时间",
        width: 160,
        key: "createDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.createDt));
        }
      },
      { name: "最后更新人", width: 160, key: "lastOperator" },
      {
        name: "更新时间",
        width: 160,
        key: "lastOperateDt",
        template: (h, props) => {
          return h("span", {}, utils.formatDate(props.row.lastOperateDt));
        }
      },
      { name: "操作备注", width: 250, key: "operateRemark" }
    ];
    const loading = ref(false);
    let installTimes = ref([]);
    let changeTaskHandlerDialogVisible = ref(false);
    let taskIds = ref([]);
    let taskIdsAll = ref([]);
    let isAll = ref(false);

    const multipleTableRef = ref(null);
    watch(isAll, newVal => {
      tableHeader[0].hidden = !newVal;
    });

    const search = type => {
      loading.value = true;
      formatParams();
      consumerSalesService
        .orderInsideHandleTask(marketParams.value)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            tableData.value = res.data.data.records;
            total.value = res.data.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const translateUpgradeType = value => {
      let text = "";
      switch (value) {
        case "UPGRADE_INSIDE_MARKET_SUPPORT":
          text = "营销内务支持";
          break;
        default:
          break;
      }
      return text;
    };
    const selectedExpectTime = val => {
      if (val !== null && installTimes.value[1]) {
        installTimes.value[1] = installTimes.value[1] + 86399999;
      } else {
        installTimes.value = null;
      }
    };
    const formatParams = () => {
      if (installTimes.value !== null) {
        marketParams.value.startTime = installTimes.value[0];
        marketParams.value.endTime = installTimes.value[1];
      } else {
        marketParams.value.startTime = null;
        marketParams.value.endTime = null;
      }
    };
    // 批量选择
    const handleSelectionChange = (selection, row) => {
      taskIdsAll.value = [];
      selection.forEach(item => {
        if (!taskIdsAll.value.some(id => id === item.id)) {
          taskIdsAll.value.push(item.id);
        }
      });
    };
    const removeTask = row => {
      MessageBox.confirm("删除后数据不可恢复，是否确定删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        consumerSalesService
          .taskDelete({ id: row.id })
          .then(res => {
            if (res.status === 200 && res.data.status) {
              Message.success("删除成功");
              search();
            }
          })
          .finally(() => {
            loading.value = false;
          });
      });
    };
    const isableRemove = row => {
      consumerSalesService
        .checkIsOnlyOnehandle({ id: row.id })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            if (res.data.data === false) {
              removeTask(row);
            } else {
              MessageBox.alert(
                "不可删除，当前单号当前节点只有一个处理人。",
                "系统提示"
              );
            }
          }
        })
        .finally(() => {});
    };
    const changeHandler = row => {
      taskIds.value = row ? [row.id] : taskIdsAll.value;
      changeTaskHandlerDialogVisible.value = true;
    };
    // 翻页回显(暂时不用，防止产品以后需要)
    const getPropsSelected = () => {
      tableData.value.forEach(row => {
        taskIdsAll.value.forEach(item => {
          if (row.id === item) {
            multipleTableRef.value.$children[0].toggleRowSelection(row, true);
          }
        });
      });
    };
    search();
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      installTimes,
      selectedExpectTime,
      translateUpgradeType,
      handleSelectionChange,
      removeTask,
      changeTaskHandlerDialogVisible,
      changeHandler,
      taskIds,
      isAll,
      multipleTableRef,
      taskIdsAll,
      isableRemove
    };
  }
});
</script>
<style lang="scss" scoped>
.datePick {
  width: 100%;
}
.market-list {
  padding: 15px;
  .search-container {
    .el-row .el-col {
      margin-bottom: 15px;
    }
  }
  .pagination {
    text-align: right;
  }
}
.title {
  font-size: 14px;
}
.allChangeText {
  display: inline-block;
  font-size: 14px;
  line-height: 20px;
  vertical-align: middle;
}
.allChangeSection {
  align-items: end;
}
.allChangeButton {
  margin-left: 10px;
}
</style>
