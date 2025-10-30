<template>
  <div v-loading="loading">
    <el-row :gutter="10" style="margin-bottom: 10px;">
      <el-col :span="4">
        <el-input
          v-model="searchParams.activity_name"
          clearable
          placeholder="请输入活动名称"
        ></el-input>
      </el-col>
      <el-col :span="8">
        <el-button type="primary" @click="search(true)" icon="el-icon-search"
          >搜索</el-button
        >
      </el-col>
    </el-row>
    <div>
      <template>
        <op-table :data="tableData" table-id="distributorsList" route-name-id>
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
          <op-column
            label="操作"
            width="250"
            fixed="right"
            init-displayed-column
          >
            <template slot-scope="scope">
              <el-button
                type="text"
                @click="openPoster(scope.row)"
                >生成二维码</el-button
              >
              <el-button
                type="text"
                @click="handleTab(scope.row, 'first')"
                >录入分销号码</el-button
              >
              <el-button
                type="text"
                @click="handleTab(scope.row, 'second')"
                >填报明细</el-button
              >
            </template>
          </op-column>
        </op-table>
      </template>

      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.page"
        :page-sizes="[20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <activityPoster ref="activityPoster" />
  </div>
</template>
<script>
import { defineComponent, ref, onMounted } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import subsidyMarketing from "@/api/subsidyMarketing";
import activityPoster from "./activityPoster.vue";
export default defineComponent({
  components: {
    activityPoster
  },
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const activityPoster = ref(null);
    // 搜索参数
    const searchParams = ref({
      activity_name: ""
    });

    const pageParams = ref({
      page: 1,
      pageSize: 20,
      total: 0
    });
    const loading = ref(false);
    const tableData = ref([]);
    const tableHeader = ref([
      {
        label: "活动名称",
        prop: "activityName",
        width: "200"
      },
      {
        label: "所属事业部",
        prop: "classifyName"
      },
      {
        label: "填报时间",
        prop: "startDt",
        template: (h, props) => {
          return props.row.startDt + " 至 " + props.row.endDt;
        }
      }
    ]);

    // 搜索
    async function search(status) {
      if (status) pageParams.value.page = 1;
      const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      let allBelongClassify = userInfo.allBelongClassify;
      const params = {
        activityName: searchParams.value.activity_name,
        processKeyList: ["CDDLSKHTZBLC"],
        classifyCodes: allBelongClassify,
        type: 2,
        pageNum: pageParams.value.page,
        pageSize: pageParams.value.pageSize
      };
      loading.value = true;
      const res = await subsidyMarketing.getActivityList(params);
      loading.value = false;
      if (res.status === 200) {
        loading.value = false;
        tableData.value = res.data.rows;
        pageParams.value.total = res.data.total;
      }
    }
    function handleTab(row, type) {
      emit("operate", {
        activityId: row.id,
        activeName: type,
        activityName: row.activityName
      });
    }
    function openPoster(row) {
      activityPoster.value.showDialog(row);
    }
    onMounted(() => {
      search();
    });
    return {
      loading,
      searchParams,
      pageParams,
      tableHeader,
      tableData,
      activityPoster,

      search,
      handleTab,
      openPoster
    };
  }
});
</script>
