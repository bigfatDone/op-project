<template>
  <div class="acticity-list">
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="search"
        :showSearchBtn="true"
        ref="searchArea"
      >
        <!--需求未定暂时隐藏-->
        <template v-slot:moreSearchBtn>
          <el-button type="text" @click="viewDescInfo"
            >什么场景会产生异常记录?</el-button
          >
        </template>
      </search-area>
    </div>
    <div class="activeTable">
      <el-table
        :data="tableData"
        border
        v-loading="loading"
        height="70vh"
        style="width: 100%"
        class="tableSeciton"
      >
        <el-table-column
          prop="flowClassifyName"
          label="所属事业部"
          width="180"
        ></el-table-column>
        <el-table-column prop="errorType" label="所属业务" width="180">
          >
          <template slot-scope="scope">
            {{ errorTypeList[scope.row.errorType] }}
          </template>
        </el-table-column>
        <af-table-column prop="processInstanceName" label="标题" width="400">
          <template slot-scope="scope">
            <el-link @click="viewInfo(scope.row)" type="primary"
              >{{ scope.row.processInstanceName }}
            </el-link>
          </template>
        </af-table-column>
        <af-table-column prop="desc" label="异常说明">
          <template slot-scope="scope">
            <el-link @click="viewDescInfo(scope.row)" type="primary"
              >{{ scope.row.desc }}
            </el-link>
          </template>
        </af-table-column>
        <el-table-column prop="createDt" label="异常产生时间" width="180">
          >
          <template slot-scope="scope">
            {{ scope.row.createDt | dataFormat("YYYY-MM-DD HH:mm:ss") }}
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageBean.page"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageBean.pageSize"
        :total="pageBean.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <el-dialog title="异常说明" :visible.sync="dialogVisible" width="50%">
      <op-table :data="errorData" style="width:100%;" max-height="400px">
        <op-column prop="errorType" label="异常类型" width="150px"></op-column>
        <op-column prop="desc" label="异常场景" align="left">
          <template slot-scope="scope">
            <div v-if="!scope.row.long">{{ scope.row.desc }}</div>
            <div v-else style="word-break: break-all;text-wrap: wrap;">
              {{ scope.row.desc }}
            </div>
          </template>
        </op-column>
      </op-table>
    </el-dialog>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea.vue";
import { getAsspApiParams } from "@/helper";
import subsidyMarketing from "@/api/subsidyMarketing";
import { defineComponent, ref } from "vue-demi";
import { useMergeClassify } from "./composables/useMergeClassify";
import { HookFunction } from "@oppein/oppein-component";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";
const { useDictData } = HookFunction;

export default defineComponent({
  components: {
    SearchArea
  },
  setup() {
    const loading = ref(false);
    const { getProjectMergeClassify, getSortClassify } = useMergeClassify();
    let dialogVisible = ref(false);
    let errorData = ref([
      {
        errorType: "系统流程异常",
        desc: "流程审核过程中获取不到审批人时；视为异常"
      },
      { errorType: "BPM异常", desc: "BPM同步失败时；视为异常" },
      {
        errorType: "金额异常",
        desc: "同步BPM成功，但返回结算状态=结算失败的单；视为异常"
      },
      {
        errorType: "金额异常",
        desc:
          "广告补贴，第二节点<确认申请>通过、合稿通过时，实际补贴金额大于集团承担金额；视为异常"
      },
      {
        errorType: "金额异常",
        desc:
          "卖场补贴，第二节点<确认申请>通过、合稿通过时，实际补贴金额大于应发补贴金额(元)；视为异常"
      },
      {
        errorType: "金额异常",
        desc:
          "通用经销商补贴，实际补贴金额大于等于30万，第二节点<确认申请>通过、合稿通过时；视为异常"
      },
      {
        errorType: "金额异常",
        desc: "所有补贴类型，在会计审核、财务审批被驳回的；视为异常"
      },
      {
        errorType: "金额异常",
        desc:
          "通用集团，实际补贴总金额大于等于100万，发起节点通过、合稿通过时；视为异常"
      },
      {
        errorType: "金额异常",
        desc:
          "装修样品，各业务模块的调整金额大于业务金额（业务金额：装修补贴信息-预发补贴金额(元)、样品补贴信息-合计补贴金额(元)、装修补贴信息-核销需发补贴金额(元)、样品补贴信息-合计补贴金额(元)、专区补贴金额(元)），第二节点<确认申请>通过、合稿通过时；视为异常",
        long: true
      }
    ]);
    const viewDescInfo = row => {
      dialogVisible.value = true;
    };
    const transLateError = value => {
      let text = "";
      switch (value) {
        case "BPM_ERROR":
          text = "BPM异常";
          break;
        case "AMOUNT_WARNING":
          text = "金额异常";
          break;
        case "SYSTEM_ERROR":
          text = "系统流程异常";
          break;
        default:
          break;
      }
      return text;
    };
    return {
      getProjectMergeClassify,
      loading,
      getSortClassify,
      dialogVisible,
      viewDescInfo,
      transLateError,
      errorData
    };
  },
  data() {
    return {
      formKey: "yxhdtb",
      tableData: [],
      params: {},
      pageBean: { page: 1, pageSize: 20, total: 0 },
      selectedList: [],
      paramsConfig: [
        {
          formType: "select",
          placeholder: "所属事业部",
          key: "classify_code",
          type: "base",
          options: []
        },
        {
          formType: "daterange",
          key: "daterange",
          type: "base"
        }
      ],
      errorTypeList: {
        BPM_ERROR: "BPM异常",
        AMOUNT_WARNING: "金额提醒",
        SYSTEM_ERROR: "系统流转异常"
      },
      searchParams: {},
      loading: false
    };
  },
  methods: {
    search() {
      let param = JSON.parse(JSON.stringify(this.searchParams));
      let belongClassifyTypeList = [];
      if (param.classify_code === "") {
        this.paramsConfig[0].options.map(list => {
          belongClassifyTypeList.push(list.value);
        });
      } else {
        belongClassifyTypeList = [param.classify_code];
      }
      this.params = {
        belongClassifyTypeList: belongClassifyTypeList,
        pageNo: this.pageBean.page,
        pageSize: this.pageBean.pageSize
      };
      if (param.daterange && param.daterange.length > 0) {
        this.params.beginDt = new Date(param.daterange[0]).getTime();
        this.params.endDt = new Date(param.daterange[1]).getTime();
      }
      this.getLists();
    },
    getLists() {
      this.loading = true;
      this.$store
        .dispatch("subsidyMarketing/pageFindActiveByProcessError", this.params)
        .then(res => {
          if (res.status === 200) {
            this.loading = false;
            let data = res.data.data;
            this.pageBean.total = data.total;
            this.tableData = data.records.map(item => {
              const classifyObj = this.paramsConfig[0].options.find(
                v => v.value === item.belongClassifyType
              );
              item.flowClassifyName = classifyObj && classifyObj.label;
              return item;
            });
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    // 获取维护关系
    maintainRelationship() {
      const postData = {
        groupRelation: "AND",
        params: {},
        querys: [
          {
            property: "TYPE",
            value: 1,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ],
        sorter: [
          {
            direction: "ASC",
            property: "id"
          }
        ]
      };
      if (this.searchParams.classify_code) {
        postData.querys.push(
          getAsspApiParams(
            "businessOnlineId",
            this.searchParams.classify_code,
            "main",
            "EQUAL",
            "AND"
          )
        );
      }
      return new Promise((resolve, reject) => {
        this.$store
          .dispatch("subsidyMarketing/shopFlowSelectListJson2", postData)
          .then(res => {
            if (res.status === 200) {
              resolve(res.data.rows);
            }
          });
      });
    },
    // 数组对象去重
    reduceFn(params, attr) {
      var result = [];
      var obj = {};
      for (var i = 0; i < params.length; i++) {
        if (!obj[params[i][attr]]) {
          result.push(params[i]);
          obj[params[i][attr]] = true;
        }
      }
      return result;
    },
    async getPermissionLineCo() {
      const res1 = await this.maintainRelationship();
      let relationshipLine = new Set();
      res1.map(item => {
        relationshipLine.add(item.businessOnlineId);
      });
      const res = await subsidyMarketing.getPermissionLineCo();
      if (res.status) {
        const options = res.data
          .filter(item => {
            return relationshipLine.has(item.belongMarketClassify);
          })
          .map(item => {
            item = {
              value: item.belongMarketClassify,
              label: item.belongDepartmentName || item.name
            };
            return item;
          });
        this.paramsConfig[0].options = this.getSortClassify(
          this.getProjectMergeClassify(options)
        );
      }
    },
    // 查看详情
    viewInfo(row, type) {
      this.$router.push({
        name: "applyDetail",
        query: {
          instId: row.processInstanceId
        },
        params: {
          category: FLOW_CATEGORY.YXBT
        }
      });
    }
  },
  async mounted() {
    await this.getPermissionLineCo();
    this.search();
  }
});
</script>
<style lang="scss" scoped>
.tableSeciton {
  margin-top: 30px;
  margin-bottom: 30px;
}
::v-deep {
  .el-pagination {
    text-align: right;
  }
}
</style>
