<template>
  <div>
    <HeaderBar>
      <span slot="title">{{ $route.query.fullName }}点将记录</span>
    </HeaderBar>
    <van-row>
      <van-col span="20">
        <van-search
          placeholder="请输标题进行搜索"
          v-model="searchValue"
          @change="onSearchChange"
          @search="onSearch"
        />
      </van-col>
      <van-col span="4">
        <div class="filter" @click="showFilter">
          <van-icon name="filter-o" />筛选
        </div>
      </van-col>
    </van-row>
    <el-scrollbar :style="scrollHeightStyle">
      <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
        <van-list
          v-model="loading"
          :finished="finished"
          finished-text="没有更多了"
          @load="onLoad"
        >
          <van-cell
            v-for="item in list"
            :key="item.ID_"
            @click="instDetail(item)"
          >
            <el-container>
              <el-main>
                <el-container>
                  <el-main>
                    <van-row type="flex">
                      <van-col span="24"
                        ><span class="span"
                          >标题:<span class="spanP ellipsis">{{
                            item.bpmProInstSubject
                          }}</span></span
                        ></van-col
                      >
                      <van-col span="24"
                        ><span class="span"
                          >组织编码:<span class="spanP">{{
                            item.orgId
                          }}</span></span
                        ></van-col
                      >
                      <van-col span="24"
                        ><span class="span"
                          >流程编号:<span class="spanP">{{
                            item.bpmProInstId
                          }}</span></span
                        ></van-col
                      >
                      <van-col span="24"
                        ><span class="span"
                          >点将类型:<span class="spanP">{{
                            item.djsTypeName
                          }}</span></span
                        ></van-col
                      >
                      <van-col span="24"
                        ><span class="span"
                          >商场名称:<span class="spanP">{{
                            item.orgName
                          }}</span></span
                        ></van-col
                      >
                      <!-- <van-col span="24"
                        ><span class="span"
                          >点将类型:<span
                            class="spanP"
                            v-show="item.DJS_TYPE_ == s.key"
                            :type="s.key"
                            v-for="s in djTypes"
                            :key="s.key"
                            >{{ s.text }}
                          </span></span
                        >
                      </van-col> -->
                      <van-col span="24"
                        ><span class="span"
                          >状态:<span
                            class="spanP"
                            v-show="filerStatus(item.bpmProInstStatus, s.value)"
                            :type="s.type"
                            v-for="(s, idx) in statusArray"
                            :key="idx"
                            >{{ s.text }}
                          </span></span
                        ></van-col
                      >
                      <van-col
                        ><span class="span"
                          >申请时间:<span class="spanP">{{
                            item.bpmProInstCreateTime.replace(/-/g, "/")
                              | dateformat("yyyy-MM-dd HH:mm:ss")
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
    <filter-popup
      :showStatus.sync="showStatus"
      :filerConfig.sync="filerConfig"
      @handleSelect="handleSelect"
    ></filter-popup>
  </div>
</template>

<script>
import req from "@/request.js";
import { Search, PullRefresh, List, Row, Col, Image, Cell, Toast } from "vant";
import deepmerge from "deepmerge";
import FilterPopup from "./FilterPopup.vue";
export default {
  name: "DjRecordList",
  components: {
    [Search.name]: Search,
    [PullRefresh.name]: PullRefresh,
    [List.name]: List,
    [Row.name]: Row,
    [Cell.name]: Cell,
    [Toast.name]: Toast,
    [Col.name]: Col,
    [Image.name]: Image,
    FilterPopup
  },
  data() {
    return {
      searchValue: "",
      queryStatus: "",
      formContentHeight: 300,
      query: {
        pageBean: { page: 1, pageSize: 20, total: 1 },
        querys: [],
        sorter: [
          {
            direction: "DESC",
            property: "bpm_pro_inst_create_time_"
          }
        ]
      },
      list: [],
      djTypes: [
        { key: "PXDJ", text: "培训点将" },
        { key: "ZDYXDJ", text: "主动营销点将" }
      ],
      statusArray: [
        { text: "全部", value: "", type: "success" },
        { text: "运行中", value: "running", type: "success" },
        { text: "驳回", value: ["back", "backToStart"], type: "danger" },
        { text: "撤销", value: "cancel", type: "warning" },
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
      filerConfig: {
        title: "筛选点将申请",
        dataList: []
      },
      loading: false,
      finished: false,
      refreshing: false,
      showStatus: false
    };
  },
  computed: {
    scrollHeightStyle() {
      const header = this.$asspMobileUtils.getWin().isWechat ? 0 : 46;
      return `height: calc(100vh - ${header}px - 54px)`;
    }
  },
  created() {
    this.initHeight();
    this.initStatus();
    this.initSearch();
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
    initSearch() {
      this.query.querys.push({
        property: "op_dj_apply_base.DJS_ID_",
        value: this.$route.query.id,
        operation: "EQUAL",
        relation: "AND"
      });
    },
    instDetail() {
      // if (item.bpmProInstStatus != "draft") {
      //   this.$router.push("/inst/" + item.bpmProInstId + "/request");
      // } else {
      //   this.$router.push(
      //     "/work/startFlow/" +
      //       item.bpmProInstProcDefId +
      //       "/" +
      //       item.bpmProInstId
      //   );
      // }
    },
    onLoad() {
      this.loading = true;
      this.refreshing = false;
      if (this.list.length >= this.query.pageBean.total) {
        this.finished = true;
        Toast("没有更多了");
        return;
      }
      req
        .post("${portal}/assp/djApplyBase/v1/getDjsApplyList", this.query)
        .then(response => {
          this.list = this.list.concat(response.data.rows);
          this.query.pageBean.total = response.data.total;
          this.query.pageBean.page = this.query.pageBean.page + 1;
          this.loading = false;
        })
        .finally(() => {});
    },
    onRefresh() {
      // 清空列表数据
      this.finished = false;
      this.onLoad();
    },
    onSearchChange() {
      this.search();
    },
    onSearch() {
      this.search();
    },
    search() {
      this.loading = true;
      let pageBean = deepmerge({}, this.query, { clone: true });
      pageBean.pageBean = { page: 1, pageSize: 20, total: 1 };
      // 搜索标题
      if (this.searchValue) {
        let params = [
          {
            group: "queryStr",
            property: "bpm_pro_inst.SUBJECT_",
            value: this.searchValue,
            operation: "LIKE",
            relation: "OR"
          }
        ];
        pageBean.querys = pageBean.querys.concat(params);
      }
      // 状态
      if (this.queryStatus) {
        pageBean.querys.push({
          group: "main",
          property: "bpm_pro_inst.STATUS_",
          value: this.queryStatus,
          operation: "IN",
          relation: "AND"
        });
      }
      req
        .post("${portal}/assp/djApplyBase/v1/getDjsApplyList", pageBean)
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
    },
    // 初始化状态选项
    initStatus() {
      let config = {
        label: "状态选择",
        key: "queryStatus",
        list: []
      };
      this.statusArray.forEach(item => {
        config.list.push({
          name: item.text,
          value: item.value,
          selected: item.value === "" ? true : false
        });
      });
      this.filerConfig.dataList.push(config);
    },
    filerStatus(STATUS_, value) {
      if (Array.isArray(value)) {
        return value.some(item => item == STATUS_);
      } else {
        return STATUS_ == value;
      }
    },
    showFilter() {
      this.showStatus = true;
    },
    /**
     * @param (Boolean) status true:确定 false:取消
     */
    handleSelect(status) {
      console.log(status);
      if (!status) return;
      this.filerConfig.dataList[0].list.forEach(item => {
        if (item.selected) {
          this.queryStatus = item.value;
        }
      });
      this.search();
    }
  }
};
</script>
<style scoped>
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

.ellipsis {
  color: #f59a23;
  display: inline-block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  width: calc(100% - 60px);
  line-height: 13px;
}
.filter {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  font-size: 15px;
}
</style>
