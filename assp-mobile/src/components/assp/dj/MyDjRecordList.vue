<template>
  <div>
    <HeaderBar> <span slot="title">我的点将记录</span> </HeaderBar>
    <van-row>
      <van-col span="10">
        <ht-select
          class="van-search"
          v-model="queryStatus"
          @change="onSearchChange"
          style="display: inline-block;width: 100%"
          :props="{ key: 'value', value: 'text' }"
          :options="statusArray"
          placeholder="状态"
        />
      </van-col>
      <van-col span="14">
        <van-search
          placeholder="请输入标题关键字"
          v-model="searchValue"
          @change="onSearchChange"
          @search="onSearch"
        />
      </van-col>
    </van-row>
    <el-scrollbar :style="'height:' + formContentHeight + 'px;'">
      <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
        <van-list
          v-model="loading"
          :finished="finished"
          :finished-text="finishText"
          @load="onLoad"
        >
          <van-cell
            v-for="item in list"
            :key="item.ID_"
            @click="instDetail(item.PROC_INST_ID_)"
          >
            <el-container>
              <el-main>
                <el-container>
                  <el-main>
                    <van-row type="flex">
                      <h3>{{ item.SUBJECT_ }}</h3>
                    </van-row>
                    <van-row type="flex">
                      <van-col span="12"
                        ><span class="span"
                          >编号:<span class="spanP">{{
                            item.PROC_INST_ID_
                          }}</span></span
                        ></van-col
                      >
                      <van-col span="12"
                        ><span class="span"
                          >状态:<span
                            class="spanP"
                            v-show="item.STATUS_ == s.value"
                            :type="s.type"
                            v-for="s in statusArray"
                            :key="s.value"
                            >{{ s.text }}
                          </span></span
                        ></van-col
                      >
                    </van-row>
                    <van-row type="flex">
                      <van-col span="24"
                        ><span class="span"
                          >点将时间:<span class="spanP"
                            >{{
                              item.ods_START_TIME_ | dateformat("yyyy-MM-dd")
                            }}至{{
                              item.ods_END_TIIME_ | dateformat("yyyy-MM-dd")
                            }}
                          </span></span
                        ></van-col
                      >
                    </van-row>
                    <van-row type="flex">
                      <van-col span="24"
                        ><span class="span"
                          >申请时间:<span class="spanP">{{
                            item.CREATE_TIME_
                              | dateformat("yyyy-MM-dd HH:mm:ss")
                          }}</span></span
                        ></van-col
                      >
                    </van-row>
                    <van-row type="flex">
                      <van-col span="24"
                        ><span class="span"
                          >当前处理人:<span class="spanP">{{
                            item.ASSIGNEE_NAME_
                          }}</span></span
                        ></van-col
                      >
                    </van-row>
                  </el-main>
                </el-container>
              </el-main>
            </el-container>
          </van-cell>
        </van-list>
      </van-pull-refresh>
    </el-scrollbar>
  </div>
</template>

<script>
import req from "@/request.js";
import { Search, PullRefresh, List, Row, Col, Image, Cell } from "vant";
import deepmerge from "deepmerge";

export default {
  name: "selectDjList",
  components: {
    [Search.name]: Search,
    [PullRefresh.name]: PullRefresh,
    [List.name]: List,
    [Row.name]: Row,
    [Cell.name]: Cell,
    [Col.name]: Col,
    [Image.name]: Image
  },
  data() {
    return {
      searchValue: "",
      bpmRunTime: req.getContext().bpmRunTime,
      queryDjType: "",
      queryStatus: "",
      formContentHeight: 300,
      query: {
        pageBean: { page: 1, pageSize: 20, total: 1 },
        querys: [],
        sorter: [
          {
            direction: "ASC",
            property: "ID_"
          }
        ]
      },
      list: [],
      djTypes: [
        { key: "PXDJ", value: "培训点将" },
        { key: "ZDYXDJ", value: "主动营销点将" }
      ],
      statusArray: [
        { text: "全部", value: "", type: "success" },
        { text: "运行中", value: "running", type: "success" },
        {
          text: "结束",
          value: "end",
          type: "info"
        },
        { text: "草稿", value: "draft", type: "info" },
        { text: "驳回", value: "back", type: "danger" },
        {
          text: "驳回到发起人",
          value: "backToStart",
          type: "danger"
        },
        { text: "撤销", value: "cancel", type: "warning" },
        { text: "撤回", value: "revoke", type: "warning" },
        { text: "撤回到发起人", value: "revokeToStart", type: "warning" },
        {
          text: "人工结束",
          value: "manualend",
          type: "info"
        },
        { text: "管理员结束", value: "adminmanualend", type: "info" }
      ],
      loading: false,
      finished: false,
      refreshing: false
    };
  },
  created() {
    this.initHeight();
  },
  computed: {
    finishText: function() {
      if (this.list.length >= this.query.pageBean.total) {
        return "没有更多了";
      }
      return "";
    }
  },
  methods: {
    initHeight() {
      if (window.innerHeight) {
        this.formContentHeight = window.innerHeight;
      } else if (document.body && document.body.clientHeight) {
        this.formContentHeight = document.body.clientHeight;
      }
      this.formContentHeight = this.formContentHeight - 100;
    },
    instDetail(procInstId) {
      this.$router.push("/inst/" + procInstId + "/request");
    },
    onLoad() {
      this.loading = true;
      this.refreshing = false;
      if (this.list.length >= this.query.pageBean.total) {
        this.finished = true;
        return;
      }
      req
        .post(
          this.bpmRunTime + "/runtime/instance/v1/getMyDjRecordList",
          this.query
        )
        .then(response => {
          this.list = this.list.concat(response.data.rows);
          this.query.pageBean.page = this.query.pageBean.page + 1;
          this.query.pageBean.total = response.data.total;
          this.loading = false;
        })
        .finally(() => {});
    },
    onRefresh() {
      // 清空列表数据
      this.finished = false;
      this.onLoad();
    },
    onSearchChange(event) {
      this.search();
    },
    onSearch(event) {
      this.search();
    },
    search() {
      this.loading = true;
      let pageBean = deepmerge({}, this.query, { clone: true });
      pageBean.pageBean = { page: 1, pageSize: 20, total: 1 };
      if (this.searchValue) {
        let params = [
          {
            property: "SUBJECT_",
            value: this.searchValue,
            group: "queryStr",
            operation: "LIKE",
            relation: "OR"
          }
        ];

        pageBean.querys = pageBean.querys.concat(params);
      }
      if (this.queryDjType) {
        pageBean.querys.push({
          property: "DJS_TYPE_",
          value: this.queryDjType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryStatus) {
        pageBean.querys.push({
          property: "tm.STATUS_",
          value: this.queryStatus,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      req
        .post(
          this.bpmRunTime + "/runtime/instance/v1/getMyDjRecordList",
          pageBean
        )
        .then(response => {
          this.list = response.data.rows;
          if (response.data.rows.length < 20) {
            this.finished = true;
          }
        })
        .finally(() => {
          this.loading = false;
          this.refreshing = false;
        });
    }
  }
};
</script>
<style scoped>
.img {
  border-width: 0px;
  position: absolute;
  left: 0px;
  top: 0px;
  width: 80px;
  height: 96px;
}

.title-divider {
  margin: 0;
  padding: 10px 10px 10px;
  color: rgba(69, 90, 100, 0.6);
  font-weight: normal;
  font-size: 14px;
  line-height: 16px;
  background: #f7f8fa;
  text-align: center;
}

.span {
  line-height: 25px;
  font-family: "PingFang-SC-Regular", "PingFang SC";
  text-decoration: none;
  color: #aaaaaa;
  text-align: left;
}

.radioButton {
  padding: 0px 3px;
}

.spanP {
  padding: 0px 0px 0px 10px;
  color: #333;
}
</style>
