<template>
  <el-dialog
    width="40%"
    title="我的草稿"
    :visible.sync="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div>
      <op-table
        :data="tableData"
        v-loading="loading"
        :maxHeight="500"
        style="width: 100%"
        table-id="draftList"
      >
        <op-column prop="title" label="标题"> </op-column>
        <op-column prop="id" label="编号" width="150"></op-column>
        <op-column fixed="right" label="操作" width="200">
          <template slot-scope="scope">
            <el-button type="text" @click="handleEdit(scope.row)"
              >查看</el-button
            >
            <el-button type="text" @click="handleDelete(scope.row)"
              >删除草稿</el-button
            >
          </template>
        </op-column>
      </op-table>
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page.sync="pageParams.pageNo"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
        style="margin-top: 15px; text-align: right;"
      >
      </el-pagination>
      <div style="text-align: center;margin-top: 15px;">
        <el-button size="small" @click="handleClose">关 闭</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import { ref, defineComponent } from "@vue/composition-api";
import flow from "@/api/flow";
import { Message, MessageBox } from "element-ui";
import useUserInfo from "@/hooks/useUserInfo";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import { useLinkToIframe } from "@/hooks/useLinkToIframe";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";

export default defineComponent({
  name: "DraftList",
  setup() {
    const { userId } = useUserInfo();
    const router = useRouter();
    const route = useRoute();
    const dialogVisible = ref(false);
    const loading = ref(false);
    const tableData = ref([]);
    const pageParams = ref({
      pageNo: 1,
      pageSize: 10,
      total: 0
    });
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER,
      route.query.forceVueRouter === "force"
    );
    const showDialog = () => {
      dialogVisible.value = true;
      fetchData();
    };

    const handleClose = () => {
      dialogVisible.value = false;
      tableData.value = [];
      pageParams.value = {
        pageNo: 1,
        pageSize: 10,
        total: 0
      };
    };

    const fetchData = () => {
      loading.value = true;
      const params = {
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize,
        orderDescs: [{ col: "last_update_dt", desc: true }],
        modelKeyList: ["SQGZLC"],
        creatorId: userId.value
      };
      flow
        .getProcessDraft(params)
        .then(res => {
          tableData.value = res.records || [];
          pageParams.value.total = res.total || 0;
        })
        .finally(() => {
          loading.value = false;
        });
    };

    const handleSizeChange = val => {
      pageParams.value.pageSize = val;
      fetchData();
    };

    const handleCurrentChange = val => {
      pageParams.value.pageNo = val;
      fetchData();
    };

    const handleEdit = row => {
      handleClose();
      routeToWithIframe(
        {
          name: "flowStart",
          query: {
            draftId: row.id,
            flowKey: "SQGZLC",
            businessKey: row.businessKey,
            type: "changeSize"
          },
          params: {
            category: FLOW_CATEGORY.AZFK
          }
        },
        { path: "/flowStart/:category", title: "发起改制" }
      );
    };

    const handleDelete = row => {
      MessageBox.confirm("确定要删除该草稿吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        loading.value = true;
        flow
          .deleteProcessDraft({ id: row.id })
          .then(res => {
            Message.success("删除成功");
            fetchData();
          })
          .finally(() => {
            loading.value = false;
          });
      });
    };

    return {
      dialogVisible,
      loading,
      tableData,
      pageParams,
      showDialog,
      handleClose,
      fetchData,
      handleSizeChange,
      handleCurrentChange,
      handleEdit,
      handleDelete
    };
  }
});
</script>

<style lang="scss" scoped>
.pagination {
  margin-top: 15px;
}
</style>
