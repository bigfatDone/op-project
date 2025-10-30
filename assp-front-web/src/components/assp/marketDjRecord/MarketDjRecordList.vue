<template>
  <div>
    <el-container style="margin: 0 auto;">
      <el-header height="60px;">
        <el-row :gutter="2">
          <el-col :span="7" :md="5">
            所属事业部
            <ht-select
              v-model="businessOnlineId"
              @change="clickClassify"
              :options="orgBelongMarketClassifys"
              :props="{
                key: 'orgBelongMarketClassify',
                value: 'orgBelongMarketClassifyName'
              }"
              placeholder="请选择事业部"
              :filterable="true"
              clearable
              style="display: inline-block;width: 75%"
            />
          </el-col>
          <el-col :span="5" :md="5">
            点将类型
            <ht-select
              v-model="pointWillType"
              :options="djTypeList"
              :props="{ key: 'key', value: 'name' }"
              :filterable="true"
              clearable
              style="display: inline-block;width: 80%"
            />
          </el-col>
          <el-col :span="5" :md="4">
            状态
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
          <el-col :span="7" :md="9">
            申请时间
            <el-date-picker
              style="width: 80%"
              size="small"
              v-model="queryDate"
              value-format="timestamp"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
          </el-col>
        </el-row>
        <el-row :gutter="2" style="margin-top:15px;">
          <el-col :span="5" :md="4">
            <el-input
              size="small"
              clearable
              placeholder="请输入流程编号关键词进行查询"
              prefix-icon="el-icon-search"
              v-model="queryStr"
            ></el-input>
          </el-col>
          <el-col :span="2" :md="2">
            <el-button
              type="primary"
              size="small"
              icon="el-icon-search"
              style="margin-left:0"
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
          :fit="true"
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
          <af-table-column label="标题" prop="bpmProInstSubject">
            <template slot-scope="scope">
              <el-link @click="handleRowClick(scope.row)" type="primary"
                >{{ scope.row.bpmProInstSubject }}
              </el-link>
            </template>
          </af-table-column>
          <af-table-column
            label="流程编号"
            prop="bpmProInstId"
          ></af-table-column>
          <af-table-column
            label="点将申请人"
            prop="djApplicant"
          ></af-table-column>
          <af-table-column
            label="申请人账号"
            prop="instCreateAccount"
          ></af-table-column>
          <af-table-column
            label="点将申请人电话"
            prop="djApplicantMobile"
          ></af-table-column>
          <af-table-column label="组织编码" prop="orgId"></af-table-column>
          <af-table-column label="商场名称" prop="orgName"></af-table-column>
          <af-table-column
            label="所属事业部"
            prop="businessOnline"
          ></af-table-column>
          <el-table-column label="点将类型" width="150">
            <template v-slot="{ row }">
              <div class="cell">{{ djTypeObj[row.djsType] }}</div>
            </template>
          </el-table-column>

          <el-table-column label="实际点将时间" width="200">
            <template v-slot="{ row }">
              <span v-if="row.startTime"
                >{{ row.startTime | dataFormat("YYYY-MM-DD") }} 至{{
                  row.endTiime | dataFormat("YYYY-MM-DD")
                }}</span
              >
            </template>
          </el-table-column>
          <el-table-column
            prop="timeOfApplication"
            width="180"
            label="申请时间"
            :show-overflow-tooltip="true"
            :sortable="true"
          >
            <template v-slot="{ row }">{{
              row.timeOfApplication | dataFormat
            }}</template>
          </el-table-column>
          <el-table-column label="状态" width="140">
            <template v-slot="{ row }">
              <div>
                {{ computedStatus(row.status) }}
              </div>
            </template>
          </el-table-column>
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
// import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import moment from "moment";

export default {
  name: "MarketDjRecordList",
  components: {},
  data() {
    return {
      data: [],
      maxHeight: 400,
      businessOnlineId: "",
      pointWillType: "",
      queryStr: "",
      queryDate: "",
      queryStatus: "",
      dicDjTypeList: [],
      djTypeList: [],
      djTypeObj: {},
      marketClassify: [], // 事业部
      orgBelongMarketClassifys: [], // 经销商所有事业部
      divisionList: [],
      loading: false,
      statusArray: [
        { text: "未评价", value: "1", type: "success" }, // 0不需要评价，1待评价，2已评价
        { text: "运行中", value: "running", type: "success" },
        {
          text: "结束",
          value: "end",
          type: "info"
        } /*{text: '草稿', value: 'draft', type: 'info'},*/,
        { text: "驳回", value: ["back", "backToStart"], type: "danger" },
        // {
        //   text: "驳回到发起人",
        //   value: "backToStart",
        //   type: "danger"
        // },
        // { text: "撤回", value: "revoke", type: "warning" },
        { text: "撤销", value: "cancel", type: "warning" },
        // { text: "撤回到发起人", value: "revokeToStart", type: "warning" },
        {
          text: "终止",
          value: "manualend",
          type: "info"
        }
        // { text: "管理员结束", value: "adminmanualend", type: "info" }
      ],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      }
    };
  },
  created() {
    this.djTypeObj = {};
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      res["djlx"].forEach(item => {
        this.djTypeObj[item.key] = item.name;
      });
      this.dicDjTypeList = res["djlx"];
      this.$store.dispatch("ucenterDic/loadMarketClassify").then(resp => {
        this.marketClassify = resp;
        this.marketClassify.forEach(cur => {
          if (cur.type === "business_division") {
            this.divisionList.push(cur.belongMarketClassify);
          }
        });
        this.getOrgBelongMarketClassifyByOrgId();
      });
    });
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
    this.search();
  },
  methods: {
    clickClassify(orgBelongMarketClassify) {
      for (let i = 0; i < this.orgBelongMarketClassifys.length; i++) {
        if (
          this.orgBelongMarketClassifys[i].orgBelongMarketClassify ==
          orgBelongMarketClassify
        ) {
          this.djTypeList = this.orgBelongMarketClassifys[i].djTypeList;
          this.pointWillType = this.djTypeList[0].key;
          return;
        }
      }
      this.djTypeList = [];
      this.pointWillType = "";
    },
    getOrgBelongMarketClassifyByOrgId() {
      if (this.curDepartmentType == "oppein") {
        this.getDjOrgByBusinessLine([]);
      } else {
        this.$http
          .get(
            "${portal}/assp/ucenterController/v1/getOrgBelongMarketClassifyByOrgId"
          )
          .then(res => {
            const belongMarketClassifys = res.data.data || [];
            var belongList = belongMarketClassifys.map(item => {
              return item.orgBelongMarketClassify;
            });
            belongList = belongList.concat(this.divisionList);
            this.getDjOrgByBusinessLine(belongList);
          });
      }
    },
    getDjOrgByBusinessLine(belongList) {
      req
        .post("${portal}/assp/flowSelect/v1/getDjOrgByBusinessLine", belongList)
        .then(res => {
          let businessLineList = [];
          res.data.data.forEach(item => {
            item.key = item.djType;
            item.name = this.djTypeObj[item.djType] || item.djType;
            for (let i = 0; i < businessLineList.length; i++) {
              if (
                item.businessLineId ==
                businessLineList[i].orgBelongMarketClassify
              ) {
                businessLineList[i].djTypeList.push(item);
                return;
              }
            }
            businessLineList.push({
              orgBelongMarketClassify: item.businessLineId,
              orgBelongMarketClassifyName: item.businessLine,
              djTypeList: [item]
            });
          });
          this.orgBelongMarketClassifys = businessLineList;
        });
    },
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
    handleRowClick(row) {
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
      const userInfo = this.$currentUser.currentUser() || {};
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 10, total: 0 };
      }
      let pageBean = { pageBean: this.pagination };
      this.loading = true;
      if (!userInfo.attributes || !userInfo.attributes.departmentNo) {
        this.$message.warning("找不到商场组织编码");
        return;
      }
      let querys = [
        {
          property: "op.org_id_",
          value: userInfo.attributes.departmentNo,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        },
        {
          property: "status",
          value: "",
          group: "main",
          operation: "NOTNULL",
          relation: "AND"
        }
      ];
      if (this.businessOnlineId) {
        querys.push({
          property: "businessOnlineId",
          value: this.businessOnlineId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.pointWillType) {
        querys.push({
          property: "djsType",
          value: this.pointWillType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryDate) {
        let startTime = this.queryDate[0];
        startTime = moment(startTime).format("YYYY-MM-DD HH:mm:ss");
        let endTime = this.queryDate[1] + 24 * 60 * 60 * 1000 - 1;
        endTime = moment(endTime).format("YYYY-MM-DD HH:mm:ss");
        let dateStrArr = [
          {
            property: "timeOfApplication",
            value: [startTime, endTime],
            operation: "BETWEEN",
            group: "datetime",
            relation: "AND"
          }
        ];
        querys = querys.concat(dateStrArr);
      }
      if (this.queryStatus) {
        if (this.queryStatus === "1") {
          querys.push({
            property: "evaluation_status",
            value: this.queryStatus,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          });
        } else {
          querys.push({
            property: "inst.STATUS_",
            value: this.queryStatus,
            group: "main",
            operation: this.queryStatus.includes("back") ? "IN" : "EQUAL",
            relation: "AND"
          });
        }
      }
      if (this.queryStr) {
        querys.push({
          property: "inst.ID_",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
      }
      pageBean.querys = querys;
      req
        .post("${portal}/assp/djApplyBase/v1/listJson", pageBean)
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

<style scoped></style>
