<template>
  <div>
    <el-container style="margin: 0 auto;">
      <el-header height="60px;">
        <div class="header-top">
          <el-button
            type="primary"
            icon="el-icon-back"
            size="small"
            @click="$router.go(-1)"
            >返回</el-button
          >
          <h3 class="title">{{ $route.query.name }}的点将记录</h3>
        </div>
        <el-row>
          <el-col :span="5" :md="4">
            状态:
            <el-select
              placeholder="全部"
              v-model="queryStatus"
              size="small"
              clearable
              style="display: inline-block;width: 80%"
            >
              <el-option
                v-for="(item, index) in statusArray"
                :key="index"
                :label="item.text"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-col>
          <el-col :span="5" :md="4">
            <el-input
              size="small"
              clearable
              placeholder="请输入标题进行搜索"
              prefix-icon="el-icon-search"
              v-model="queryStr"
            ></el-input>
          </el-col>
          <el-col :span="2" :md="2">
            <el-button
              type="primary"
              size="small"
              icon="el-icon-search"
              style="margin-left:10px"
              @click="search(true)"
              >搜索
            </el-button>
          </el-col>
        </el-row>
      </el-header>
      <el-main>
        <el-table
          :data="data"
          border
          v-loading.fullscreen.lock="loading"
          style="width: 100%"
          :max-height="maxHeight"
        >
          <el-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          />
          <af-table-column prop="bpmProInstSubject" label="标题" align="center">
            <!-- <template slot-scope="scope">
              <el-link @click="viewInstances(scope.row)" type="primary"
                >{{ scope.row.bpmProInstSubject }}
              </el-link>
            </template> -->
          </af-table-column>
          <af-table-column
            prop="bpmProInstId"
            label="流程编号"
            :show-overflow-tooltip="true"
          />
          <af-table-column
            prop="orgId"
            label="组织编码"
            :show-overflow-tooltip="true"
          />
          <af-table-column
            prop="orgName"
            label="商场名称"
            :show-overflow-tooltip="true"
          />
          <af-table-column
            prop="businessOnline"
            label="所属事业部"
            :show-overflow-tooltip="true"
          />
          <el-table-column label="点将类型" width="150">
            <template v-slot="{ row }">
              <div
                v-show="row.djsType == s.key"
                v-for="s in djsTypeArray"
                :key="s.key"
              >
                {{ s.name }}
              </div>
            </template>
          </el-table-column>
          <af-table-column label="实际点将时间">
            <template v-slot="{ row }">
              <!-- 实际点将时间 -->
              <div class="cell" v-if="row.startTime">
                {{ row.startTime | dataFormat("YYYY-MM-DD") }}至{{
                  row.endTiime | dataFormat("YYYY-MM-DD")
                }}
              </div>
              <div class="cell" v-else-if="row.odsStartTime">
                {{ row.odsStartTime | dataFormat("YYYY-MM-DD") }}至{{
                  row.odsEndTiime | dataFormat("YYYY-MM-DD")
                }}
              </div>
            </template>
          </af-table-column>
          <af-table-column prop="bpmProInstCreateTime" label="申请时间">
          </af-table-column>
          <el-table-column label="状态" width="100">
            <template v-slot="{ row }">
              <div>
                {{ computedStatus(row.bpmProInstStatus) }}
              </div>
            </template>
          </el-table-column>
          <!-- <af-table-column label="操作">
            <template v-slot="{ row }">
              <el-button
                type="success"
                size="small"
                plain
                @click="viewInstances(row)"
                >查看
              </el-button>
            </template>
          </af-table-column> -->
        </el-table>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            small
            :disabled="loading"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[10, 20, 50, 100, 200, 300]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";

import HtSelectDic from "@/components/dialog/HtSelectDic.vue";

export default {
  name: "djsInfoList",
  components: { HtSelectDic },
  data() {
    return {
      maxHeight: 400,
      data: [],
      djsList: [],
      queryStr: "",
      queryStatus: "",
      djsTypeArray: [],
      loading: false,
      statusArray: [
        { text: "运行中", value: "running", type: "success" },
        { text: "撤销", value: "cancel", type: "warning" },
        { text: "驳回", value: ["back", "backToStart"], type: "danger" },
        {
          text: "终止",
          value: "manualend",
          type: "info"
        },
        {
          text: "结束",
          value: "end",
          type: "info"
        }
      ],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      }
    };
  },
  created() {
    setTimeout(() => {
      if (window.innerHeight) {
        this.maxHeight = window.innerHeight;
      } else if (document.body && document.body.clientHeight) {
        this.maxHeight = document.body.clientHeight;
      }
      this.maxHeight = this.maxHeight - (window !== top ? 125 : 250);
    });
  },
  mounted() {
    this.djsList = [];
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.djsTypeArray = res["djlx"];
    });
    this.search();
  },
  methods: {
    computedStatus(status) {
      return this.statusArray.reduce((prev, cur) => {
        if (typeof cur.value === "string" && cur.value === status) {
          prev = cur.text;
        } else if (
          typeof cur.value === "object" &&
          cur.value.includes(status)
        ) {
          prev = cur.text;
        }
        return prev;
      }, "");
    },
    // handleRowClick(row) {
    //   switch (row.STATUS_) {
    //     case "draft":
    //       this.$router.push("/start/" + row.PROC_DEF_ID_ + "/" + row.ID_);
    //       break;
    //     default:
    //       if (row.bpmTaskId) {
    //         this.$router.push("/task/" + row.bpmTaskId + "/0");
    //       }
    //       break;
    //   }
    // },
    viewInstances(row) {
      this.$router.push("/inst/" + row.bpmProInstId + "/request");
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search();
    },
    search(resetPage) {
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 10, total: 0 };
      }
      this.loading = true;
      let pageBean = { pageBean: this.pagination };
      let querys = [
        // {
        //   property: "START_TIME_",
        //   value: [], // 近90天记录
        //   group: "main",
        //   operation: "IN",
        //   relation: "AND"
        // },
        {
          property: "op_dj_apply_base.DJS_ID_",
          value: this.$route.query.id,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        }
      ];

      if (this.queryStatus) {
        querys.push({
          property: "bpm_pro_inst.STATUS_",
          value: this.queryStatus,
          group: "main",
          operation: this.queryStatus.includes("back") ? "IN" : "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        querys.push({
          property: "bpm_pro_inst.SUBJECT_",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
      }
      pageBean.querys = querys;
      req
        .post("${portal}/assp/djApplyBase/v1/getDjsApplyList", pageBean)
        .then(response => {
          this.data = response.data.rows;
          this.pagination = {
            page: response.data.page,
            pageSize: response.data.pageSize,
            total: response.data.total
          };
        })
        .finally(() => (this.loading = false));
    }
  }
};
</script>

<style lang="scss" scoped>
.header-top {
  display: flex;
  margin-bottom: 10px;
  .el-button {
    width: 73px;
  }
  .title {
    flex: 1;
    text-align: center;
    font-size: 16px;
    margin: 5px 0;
  }
}
</style>
