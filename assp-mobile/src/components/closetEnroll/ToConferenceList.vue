<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">确认与会</span>
      </HeaderBar>
    </div>
    <div class="list_content">
      <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
        <!-- :immediate-check="false" -->
        <van-list
          v-model="loading"
          :finished="finished"
          finished-text="没有更多了"
          :immediate-check="false"
          @load="onLoad"
        >
          <div class="card">
            <van-row
              v-for="item in list.filter(v => {
                return v.status == 0 || v.status == 1;
              })"
              :key="item.id"
              class="card_content"
            >
              <van-col span="12">
                <van-icon
                  name="user-circle-o"
                  :color="
                    item.applicantGender == '0' ||
                    item.applicantGender == 'male'
                      ? '#81d3f8'
                      : '#ec808d'
                  "
                  class="user"
                />
                <span>{{ item.applicantName }}</span>
              </van-col>
              <van-col span="12" class="right">
                <span :class="{ red: item.status == 1 || item.status == 0 }">
                  {{ item.status | showStatusName }}
                </span>
                <van-icon name="arrow" />
              </van-col>
              <van-col span="24">
                <van-divider />
              </van-col>
              <van-col span="24" class="center" v-if="item.status == 0">
                <van-button
                  round
                  hairline
                  type="info"
                  @click="goToChange(item)"
                >
                  更换参会人
                </van-button>
                <van-button
                  round
                  hairline
                  type="info"
                  @click="goToAbsent(item)"
                >
                  缺席申请
                </van-button>
                <van-button
                  round
                  hairline
                  type="info"
                  @click="goToTakePart(item)"
                >
                  确认参与
                </van-button>
              </van-col>
              <van-col span="24" class="center" v-if="item.status == 1">
                <van-button
                  round
                  hairline
                  type="info"
                  @click="goToTakePart(item)"
                >
                  补全信息
                </van-button>
              </van-col>
            </van-row>
          </div>
        </van-list>
      </van-pull-refresh>
    </div>
    <div class="list_foot center">
      <van-button round hairline type="info" @click="goToApply">
        申请新增人员
      </van-button>
    </div>
  </div>
</template>

<script>
import {
  Search,
  Icon,
  Card,
  PullRefresh,
  Toast,
  List,
  Cell,
  Button,
  Divider
} from "vant";
import Vue from "vue";
import meetingManage from "@/api/meetingManage";
import { getAsspApiParams } from "@/helper";
import flow from "@/api/flow.js";
Vue.use(Search);
Vue.use(Icon);
Vue.use(Card);
Vue.use(PullRefresh);
Vue.use(Toast);
Vue.use(List);
Vue.use(Cell);
Vue.use(Button);
Vue.use(Divider);
export default {
  components: {},
  filters: {
    showStatusName(val) {
      const nameList = [
        "待商场确认",
        "待补全信息",
        "待审核",
        "确认出席",
        "确认缺席"
      ];
      if (val || val == 0 || val == "0") {
        return nameList[val];
      }
      return "";
    }
  },
  data() {
    return {
      refreshing: false,
      loading: false,
      finished: false,
      list: [],
      params: {
        pageBean: { page: 1, pageSize: 10, total: 0 },
        querys: []
      },
      flowId: "",
      user: ""
    };
  },
  created() {},
  mounted() {
    this.$nextTick(() => {
      document.querySelector(".el-main.base-main").style.height = "100%";
      document.querySelector(".el-main.base-main").style.overflow = "hidden";
    });
    // 获取用户信息
    this.user = JSON.parse(sessionStorage.getItem("currentUser"));
    if (this.user.attributes) {
      this.params.querys = [
        getAsspApiParams(
          "ORG_NO_",
          this.user.attributes.departmentNo,
          "AND",
          "EQUAL"
        ),
        getAsspApiParams("MEETING_ID_", this.$route.query.id, "AND", "EQUAL")
      ];
      this.onLoad();
    }
    this.getFlowId();
  },
  methods: {
    getFlowId() {
      let querys = [
        {
          property: "defKey",
          value: "zdrycylc",
          // value: "yjjxszdbmlc",
          group: "main",
          operation: "LIKE",
          relation: "AND"
        },
        {
          property: "is_main_",
          value: "Y",
          group: "main",
          operation: "LIKE",
          relation: "AND"
        }
      ];
      let data = {
        pagination: {
          page: 1,
          pageSize: 100,
          total: 0
        },
        querys
      };
      flow.getFlowId(data).then(response => {
        if (response) {
          this.flowId = response.rows[0].defId;
        }
      });
    },
    // 更换参会人
    goToChange(obj) {
      sessionStorage.setItem("meetingInfo", this.$route.query.id);
      // this.$router.push({
      //   path: "/task/" + obj.taskId + "/0?applyType=2"
      // });
      this.$router.push({
        path: "/taskCloset/" + obj.taskId + "/0?applyType=2&subject=更换参会人"
      });
    },
    // 确认参与/补全信息
    goToTakePart(obj) {
      if (obj.status == 0) {
        // 状态修改：确认参与==>补全信息
        Promise.all([
          meetingManage.updateOneColumn({
            ids: [obj.id],
            key: "status",
            value: "1"
          })
          // meetingManage.updateOneColumn({
          //   ids: [obj.id],
          //   key: "determineJoin",
          //   value: "1"
          // })
        ]).then(response => {
          if (response) {
            this.goToAppoint(obj, "确认参与");
          }
        });
      } else {
        this.goToAppoint(obj, "补全信息");
      }
    },
    goToAppoint(obj, subject) {
      sessionStorage.setItem("meetingInfo", this.$route.query.id);
      this.$router.push({
        path: "/taskCloset/" + obj.taskId + "/0?applyType=0&subject=" + subject
      });
    },
    // 缺席申请
    goToAbsent(obj) {
      sessionStorage.setItem("meetingInfo", this.$route.query.id);
      this.$router.push({
        path: "/taskCloset/" + obj.taskId + "/0?applyType=3&subject=缺席申请"
      });
    },
    // 申请新增人员
    goToApply() {
      sessionStorage.setItem("meetingInfo", this.$route.query.id);
      let orgInfo = {
        ORG_NO_: this.user.attributes.departmentNo,
        ORG_NAME_: this.user.attributes.orgName
      };
      sessionStorage.setItem("orgInfo", JSON.stringify(orgInfo));
      this.$router.push({
        path: "/agentStart/" + this.flowId + "/0?applyType=1&subject=1"
      });
    },
    onLoad() {
      meetingManage
        .getOrganizersList(this.params)
        .then(response => {
          if (response) {
            this.loading = false;
            if (this.params.pageBean.page == 1) {
              this.list = response.rows;
            } else {
              this.list = this.list.concat(response.rows);
            }
            if (
              response.page == Math.ceil(response.total / response.pageSize) ||
              response.rows.length == 0
            ) {
              //数据全部加载完成
              this.finished = true;
            } else {
              this.finished = false;
              this.params.pageBean.page += 1;
            }
          }
        })
        .finally(() => {
          this.loading = false;
          this.refreshing = false;
        });
    },
    onRefresh() {
      this.params.pageBean.page = 1;
      // 清空列表数据
      this.finished = false;
      this.loading = true;
      this.onLoad();
    }
  }
};
</script>
<style scoped>
.content {
  height: 100%;
  overflow: hidden;
}
.tab-bar {
  height: 46px;
}
.list_content {
  height: calc(100% - 106px);
  overflow: auto;
}
.card {
  padding: 10px;
}
.card >>> .van-row.card_content {
  box-shadow: 1px 2px 5px rgb(0 0 0 / 0.35);
  /* height: 80px; */
  margin-bottom: 10px;
  padding: 10px;
  font-size: 16px;
  border-radius: 5px;
}
.card >>> .van-row.card_content .van-col {
  line-height: 30px;
  color: #333;
}
.card >>> .van-row.card_content .right .van-icon {
  font-size: 20px;
  vertical-align: 2px;
  color: #333;
}
.card >>> .van-row.card_content .van-icon.user {
  font-size: 26px;
}
.card >>> .van-row.card_content span {
  vertical-align: text-bottom;
  padding-left: 5px;
}
.card >>> .van-row.card_content .right {
  text-align: right;
}
.card >>> .van-row.card_content .right span {
  padding-right: 5px;
  color: red;
  font-size: 15px;
}
.card >>> .van-row.card_content .right span.gray {
  color: #aaaaaa;
}
.card >>> .van-row.card_content .right span.green {
  color: #95f204;
}
.card >>> .van-row.card_content .right span.red {
  color: red;
}
.card >>> .van-row.card_content .right span.orange {
  color: #f59a23;
}
.card >>> .van-row.card_content .van-divider {
  margin: 0 0 5px 0;
}
.card >>> .van-row.card_content button {
  background: white;
  color: #f59a23;
  height: 30px;
  line-height: 30px;
  border-color: #f59a23;
}
.center {
  text-align: center;
}
.center button {
  margin: 0 5px;
}
.list_foot {
  padding: 10px;
}
.list_foot button {
  background: #f59a23;
  color: white;
  height: 40px;
  line-height: 40px;
  border-color: #f59a23;
  width: 70%;
}
.center.van-row >>> .van-button__content .van-button__text {
  padding: 0;
}
</style>
