<script>
import { onMounted, reactive, ref } from "vue-demi";
import subsidyReport from "@/api/subsidyReport";
import dayjs from "dayjs";

export default {
  name: "decorationAdvertisingLogs",
  setup() {
    const loading = ref(false);
    const logs = ref([{}]);
    const pageInfo = reactive({
      pageNo: 1,
      pageSize: 10,
      total: 0
    });

    onMounted(() => {
      fetchData();
    });

    async function fetchData() {
      loading.value = true;
      const { status, data } = await subsidyReport
        .subsidiesReportSendListJson(pageInfo)
        .then(res => res.data)
        .finally(() => (loading.value = false));
      if (status) {
        const { rows, total } = data;
        // actualSendTime
        pageInfo.total = total;
        logs.value = rows.map(_ => {
          if (_.actualSendTime) {
            _.actualSendTime = dayjs(_.actualSendTime).format(
              "YYYY-MM-DD HH:MM:ss"
            );
          }
          return _;
        });
      }
    }

    function handlePageChange(pageNo) {
      pageInfo.pageNo = pageNo;
      fetchData();
    }

    function handlePageSizeChange(size) {
      pageInfo.pageSize = size;
      fetchData();
    }

    return {
      loading,
      logs,
      pageInfo,
      handlePageChange,
      handlePageSizeChange
    };
  }
};
</script>

<template>
  <div class="logs-container">
    <el-card shadow="never">
      <el-table :data="logs" style="width: 100%" v-loading="loading" border>
        <el-table-column label="标题" prop="title" width="260"></el-table-column>
        <el-table-column label="接收人" prop="receiverName"></el-table-column>
        <el-table-column
          label="接收时间"
          prop="expectSendTime"
          width="180"
        ></el-table-column>
        <el-table-column label="发送人" prop="creator"></el-table-column>
        <el-table-column
          label="发送时间"
          prop="actualSendTime"
          width="180"
        ></el-table-column>
        <el-table-column width="120" label="发送内容" prop="subject" align="center">
          <template slot-scope="{ row }">
            <el-button
              type="text"
              size="mini"
              @click="
                $router.push({
                  path: '/decorationAdvertisingPreviewPage/menu',
                  query: { id: row.id }
                })
              "
              plain
              >查看</el-button
            >
          </template>
        </el-table-column>
        <el-table-column
          width="200"
          label="查阅情况"
          prop="readerNameList"
        ></el-table-column>
      </el-table>
      <el-pagination
        style="margin-top: 15px;"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :total="pageInfo.total"
        :page-size="pageInfo.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange"
        @size-change="handlePageSizeChange"
      ></el-pagination>
    </el-card>
  </div>
</template>

<style scoped lang="scss">
::v-deep .el-pagination {
  text-align: right;
}
</style>
