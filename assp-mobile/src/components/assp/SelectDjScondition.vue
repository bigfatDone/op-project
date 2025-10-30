<template>
  <div class="condition">
    <HeaderBar> <span slot="title">选择点将流程</span> </HeaderBar>
    <div class="djContent">
      <div class="name">所属事业部:</div>
      <van-row class="content">
        <van-col
          span="10"
          v-for="(item, index) in lineColumns"
          :key="index"
          :offset="index % 2 === 0 ? 1 : 2"
        >
          <div
            :class="['default', 'ellipsis', { 'is-select': item.selected }]"
            @click="lineonConfirm(item, index)"
          >
            {{ item.value }}
          </div>
        </van-col>
      </van-row>
      <div class="redClass" v-if="forbiddenClassify.length">
        提示：
        <span v-for="(item, index) in forbiddenClassify" :key="index">
          <span>{{ item.orgBelongMarketClassifyName }}</span>
          <span v-if="index + 1 < forbiddenClassify.length">、</span>
        </span>
        为拟淘汰或淘汰状态，不可发起点将。
      </div>
      <div class="name">点将类型:</div>
      <van-row class="content" style="padding-bottom: 70px">
        <van-col
          span="10"
          v-for="(item, index) in djTypeColumns"
          :key="index"
          :offset="index % 2 === 0 ? 1 : 2"
        >
          <div
            :class="['default', 'ellipsis', { 'is-select': item.selected }]"
            @click="typeonConfirm(item, index)"
          >
            {{ item.value }}
          </div>
        </van-col>
      </van-row>
    </div>
    <div class="btn-content">
      <van-button class="start-dj" type="primary" block @click="starDj"
        >开始点将</van-button
      >
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import { Picker } from "vant";
import { Popup } from "vant";
import { Field } from "vant";
import { Button } from "vant";
import { Col, Row } from "vant";
Vue.use(Button);
Vue.use(Field);
Vue.use(Picker);
Vue.use(Popup);
Vue.use(Col);
Vue.use(Row);
import { Toast } from "vant";
import { mapState } from "vuex";
import CurrentUser from "@/currentUser.js";

export default {
  name: "selectDjScondition",
  data() {
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    return {
      selectLine: "",
      lineColumns: [],
      djTypeColumns: [],
      selectDjType: "",
      djTypeList: [],
      dicDjTypeList: [],
      curDepartmentType: user.attributes.departmentType,
      orgId: user.attributes.orgId,
      currentUser: user,
      djTypes: {},
      divisionList: [],
      orgBelongMarketClassifys: [],
      marketClassify: [],
      querys: [
        {
          group: "main",
          operation: "EQUAL",
          property: "BUSINESS_LINE_ID_",
          relation: "AND",
          value: ""
        },
        {
          group: "main",
          operation: "EQUAL",
          property: "DJ_TYPE_",
          relation: "AND",
          value: ""
        },
        {
          group: "main",
          operation: "EQUAL",
          property: "whetherCrossRegional",
          relation: "AND",
          value: false // 所有点将列表 是否跨区 whetherCrossRegional 默认 false
        },
        {
          group: "main",
          operation: "IN",
          property: "classification",
          relation: "AND",
          value: [] // 橱柜展示设计分类
        }
      ],
      isYiGuiDepartment: false,
      isAgent: false,
      baseOrgByBusinessLine: [],
      forbiddenClassify: []
    };
  },
  components: {},
  watch: {
    selectLine: {
      handler: function(val) {
        this.lineColumns.map(item => {
          if (item.value === val) {
            item.selected = true;
          } else {
            item.selected = false;
          }
        });
      }
    },
    selectDjType: {
      handler: function(val) {
        this.djTypeColumns.map(item => {
          if (item.value === val) {
            item.selected = true;
          } else {
            item.selected = false;
          }
        });
      }
    }
  },
  computed: {
    ...mapState({
      brandCategorys: state => {
        return state.ucenterDic.brandCategorys;
      }
    })
  },
  created() {
    this.isAgent = CurrentUser.isAgent();
    this.isYiGuiDepartment = CurrentUser.isYiGuiDepartment();
    // this.loadInitData();
  },

  methods: {
    starDj() {
      let selectDjType = { key: this.querys[1].value, name: this.selectDjType };
      let orgBelongMarketClassify = this.querys[0].value;
      if (!orgBelongMarketClassify) {
        this.$toast("请选择所属事业部！");
        return;
      } else if (!this.selectDjType) {
        this.$toast("请选择点将类型！");
        return;
      }
      if (orgBelongMarketClassify === "OP-YG0") {
        this.$router.push({
          path: "/yiguiDj"
        });
        return;
      } else if (orgBelongMarketClassify === "OP-CG0") {
        this.$router.push({
          path: "/chuguiDj"
        });
        return;
      } else if (orgBelongMarketClassify === "OP-DJG1") {
        this.$router.push({
          path: "/dajiajuDj"
        });
        return;
      } else if (orgBelongMarketClassify === "OP-ZZAO") {
        this.$router.push({
          path: "/zzaoDj"
        });
        return;
      }
      let brandCategory = this.brandCategorys[orgBelongMarketClassify];
      this.$loading({ fullscreen: true });
      this.$http
        .post("${portal}/assp/flowSelect/v1/getList", {
          businessOnlineId: orgBelongMarketClassify,
          djType: selectDjType.key
        })
        .then(res => {
          this.$loading().close();
          if (
            res.data.status &&
            res.data.data &&
            res.data.data[0] &&
            res.data.data[0].flowDefKey
          ) {
            var flowSelect = res.data.data[0];
            const routerObject = {
              querys: this.querys,
              flowDefId: flowSelect.flowDefId,
              flowSelect: flowSelect,
              selectDjType: selectDjType
            };
            const { whetherSelectGeneral } = flowSelect;
            if (whetherSelectGeneral === "1") {
              let queryOb = {};
              let user = JSON.parse(sessionStorage.getItem("currentUser"));
              // 是否跨区点将
              queryOb["whetherCrossRegional"] = false;
              //是否重叠点将
              queryOb["whetherOverlap"] = flowSelect.whetherOverlap;
              queryOb["user"] = user;
              queryOb["djType"] = selectDjType;
              queryOb["brandCategory"] = brandCategory;
              // FIXME: 这里存在多品牌品类的问题，后续要改成交互选择
              // 这里如果是卫浴商场账号进入橱柜展示设计，事业线传卫浴
              let paramsOrgBelongMarketClassify = "";
              if (
                !this.baseOrgByBusinessLine.some(
                  item => item.orgBelongMarketClassify === "OP-CG0"
                ) &&
                orgBelongMarketClassify == "OP-CG0" &&
                this.selectDjType.value === "展示设计点将"
              ) {
                paramsOrgBelongMarketClassify = "OP-WY0";
              } else {
                paramsOrgBelongMarketClassify = orgBelongMarketClassify;
              }
              let url =
                "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" +
                this.orgId +
                // "&orgBrand=" +
                // brandCategory.brand +
                // "&orgCategory=" +
                // brandCategory.category +
                "&orgBelongMarketClassify=" +
                paramsOrgBelongMarketClassify;
              this.$http.get(url).then(response => {
                const allOrgInfo = response.data.data || [];
                const orgInfo = allOrgInfo.filter(
                  item => item.orgForbiddenStatus == 0
                );
                queryOb["org"] = orgInfo ? orgInfo[0] : null;
                if (
                  user.attributes.departmentType != "oppein" &&
                  !queryOb["org"]
                ) {
                  Toast("未获取到商场经营权，请联系管理员");
                  return;
                }
                sessionStorage.setItem(
                  "flowQueryOb",
                  Base64.encode(JSON.stringify(queryOb))
                );
                this.$router.push({
                  path: "/work/agentStart/" + flowSelect.flowDefId + "/0"
                });
              });
            } else {
              if (orgBelongMarketClassify !== "OP-CXFZ0") {
                this.$router.push({
                  path: "/selectDjList",
                  query: {
                    routerObject: encodeURIComponent(
                      Base64.encode(JSON.stringify(routerObject))
                    )
                  }
                });
              } else {
                this.$router.push({
                  path: "/createNewDj"
                });
              }
            }
          } else {
            if (this.curDepartmentType != "oppein") {
              Toast("您当前商场所属品牌品类无法发起该点将,请联系商场管理员!");
            } else {
              Toast("您当前无权限发起该点将,请联系管理员!");
            }
          }
        });
    },
    lineonConfirm(item, index) {
      this.selectLine = item.value;
      this.querys[0].value = this.orgBelongMarketClassifys[
        index
      ].orgBelongMarketClassify;
      this.selectDjType = "";
      const customDjType = ["OP-YG0", "OP-CG0", "OP-DJG1", "OP-ZZAO"];
      const customDjTypeName = [
        "欧派营销第一事业部点将",
        "欧派营销第二事业部点将",
        "欧派营销第三事业部点将",
        "集团制造点将"
      ];
      var customIndex = customDjType.indexOf(this.querys[0].value);
      if (customIndex != -1) {
        this.djTypeColumns = [
          {
            selected: true,
            value: customDjTypeName[customIndex]
          }
        ];
        this.djTypeList = [{}];
        this.typeonConfirm(this.djTypeColumns[0], 0);
      } else {
        this.djTypeList = this.orgBelongMarketClassifys[index].djTypeList;
        this.djTypeColumns = [];
        for (let x = 0; x < this.djTypeList.length; x++) {
          this.djTypeColumns.push({
            value: this.djTypeList[x].name,
            selected: false
          });
        }
        // 当所属事业部选择为“欧派创新发展事业部”时，点将类型默认选中“欧派创新模式点将”
        if (this.querys[0].value === "OP-CXFZ0") {
          this.typeonConfirm(this.djTypeColumns[0], 0);
        }
      }
    },
    typeonConfirm(item, index) {
      this.selectDjType = item.value;
      this.querys[1].value = this.djTypeList[index].key;
    },
    resetData() {
      this.selectLine = "";
      this.lineColumns = [];
      this.djTypeColumns = [];
      this.querys[0].value = "";
      this.querys[1].value = "";
    },
    async loadInitData() {
      this.resetData();
      if (this.curDepartmentType == "oppein") {
        await this.getjtnbPersonnel();
      }
      this.$loading({ fullscreen: true });
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        this.$loading().close();
        this.dicDjTypeList = res["djlx"];
        // for (let x = 0; x < this.dicDjTypeList.length; x++) {
        //   this.djTypeColumns.push({
        //     value: this.dicDjTypeList[x].name,
        //     selected: false
        //   });
        // }
        this.djTypes = {};
        this.dicDjTypeList.forEach(item => {
          this.djTypes[item.key] = item.name;
        });
        this.$store
          .dispatch("ucenterDic/loadMarketClassify", {
            filterOrgClassify: true
          })
          .then(resp => {
            this.marketClassify = resp;
            this.marketClassify.forEach(cur => {
              if (cur.type === "business_division") {
                this.divisionList.push(cur.belongMarketClassify);
              }
            });
            this.getOrgBelongMarketClassifyByOrgId(res["JTNBDJQX"]);
          });
      });
    },
    getOrgBelongMarketClassifyByOrgId(jtnbPower) {
      this.$loading({ fullscreen: true });
      if (this.curDepartmentType == "oppein") {
        this.getDjOrgByBusinessLine([], jtnbPower);
      } else {
        this.$http
          .get(
            "${ucenterapi}/internal/org/selectAllOrgMarketManageRightListByOrgId?orgId=" +
              this.orgId
          )
          .then(res => {
            this.forbiddenClassify = [];
            const belongMarketClassifys = res.data.data || [];
            var belongList = [];
            belongMarketClassifys.map(item => {
              if (item.orgForbiddenStatus == 0) {
                belongList.push(item.orgBelongMarketClassify);
              } else {
                const hadClassify = this.forbiddenClassify.find(
                  x =>
                    x.orgBelongMarketClassify === item.orgBelongMarketClassify
                );
                if (!hadClassify) {
                  const allForbidden = belongMarketClassifys.find(
                    x =>
                      x.orgBelongMarketClassify ===
                        item.orgBelongMarketClassify &&
                      x.orgForbiddenStatus === 0
                  );
                  if (!allForbidden) {
                    this.forbiddenClassify.push(item);
                  }
                }
              }
            });
            if (!belongList.length) {
              this.$alert(
                "该商场为拟淘汰或淘汰状态，不可发起点将，请联系商场管理员！",
                "提示",
                {
                  confirmButtonText: "返回首页",
                  showClose: false,
                  callback: action => {
                    this.$loading().close();
                    this.$router.back();
                  }
                }
              );
              return;
            }
            belongList = belongList.concat(this.divisionList);
            this.getDjOrgByBusinessLine(belongList, jtnbPower);
          });
      }
    },
    getDjOrgByBusinessLine(belongList, jtnbPower) {
      this.$http
        .post("${portal}/assp/flowSelect/v1/getDjOrgByBusinessLine", belongList)
        .then(res => {
          this.$loading().close();
          let businessLineList = [];
          res.data.data.forEach(item => {
            if (
              this.curDepartmentType == "oppein" &&
              !this.checkJtnbPower(item.djType, jtnbPower)
            )
              return;
            item.key = item.djType;
            item.name = this.djTypes[item.djType] || item.djType;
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
          this.baseOrgByBusinessLine = JSON.parse(
            JSON.stringify(businessLineList)
          );
          if (
            businessLineList.some(
              list => list.orgBelongMarketClassify === "OP-WY0"
            ) &&
            !businessLineList.some(
              list => list.orgBelongMarketClassify === "OP-CG0"
            )
          ) {
            let obj = {
              orgBelongMarketClassifyName: "厨房事业部",
              orgBelongMarketClassify: "OP-CG0",
              djTypeList: [
                {
                  businessLine: "厨房事业部",
                  businessLineId: "OP-CG0",
                  djType: "ZSSJDJ",
                  key: "ZSSJDJ",
                  name: "展示设计点将"
                }
              ]
            };
            businessLineList.push(obj);
          }
          this.orgBelongMarketClassifys = businessLineList;
          var isYiGuiDepartment = this.isYiGuiDepartment;
          if (isYiGuiDepartment) {
            var zhinengIndex = ["0022", "0018", "0746"].indexOf(
              isYiGuiDepartment
            );
            var orgBelongMarketClassifyList = [
              {
                belongDepartmentId: "0022",
                orgBelongMarketClassifyName: "欧派营销第一事业部",
                orgBelongMarketClassify: "OP-YG0"
              },
              {
                belongDepartmentId: "0018",
                orgBelongMarketClassifyName: "欧派营销第二事业部",
                orgBelongMarketClassify: "OP-CG0"
              },
              {
                belongDepartmentId: "0746",
                orgBelongMarketClassifyName: "欧派营销第三事业部",
                orgBelongMarketClassify: "OP-DJG1"
              }
            ];
            if (zhinengIndex == -1) {
              for (let item of orgBelongMarketClassifyList) {
                if (this.hasNotSameItem(this.orgBelongMarketClassifys, item))
                  this.orgBelongMarketClassifys.push(item);
              }
            } else {
              let item = orgBelongMarketClassifyList[zhinengIndex];
              if (this.hasNotSameItem(this.orgBelongMarketClassifys, item))
                this.orgBelongMarketClassifys.push(item);
            }
          }
          this.onLineColumnsColChange();
        });
    },
    getjtnbPersonnel() {
      return new Promise(resolve => {
        const ajaxParams = {
          pageBean: { page: 1, pageSize: 10000, total: 0 },
          querys: [
            {
              property: "deleted",
              value: 0,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            }
          ],
          sorter: [{ direction: "DESC", property: "lastUpdateDt" }]
        };
        this.$http
          .post("${portal}/assp/djPeopleRight/v2/query", ajaxParams)
          .then(response => {
            this.JTNBDJPersonnelList = response.data.data.rows || [];
            resolve(true);
          });
      });
    },
    checkJtnbPower(djType) {
      if (djType === "JTNBDJ") {
        const account = this.currentUser.account.toUpperCase();
        return this.JTNBDJPersonnelList.some(item => {
          let key = item.busiNo.toUpperCase();
          return key === account;
        });
      }
      return true;
    },
    hasNotSameItem(list, item) {
      for (let obj of list) {
        if (obj.orgBelongMarketClassify == item.orgBelongMarketClassify)
          return false;
      }
      return true;
    },
    onLineColumnsColChange() {
      for (let x = 0; x < this.orgBelongMarketClassifys.length; x++) {
        this.lineColumns.push({
          value: this.orgBelongMarketClassifys[x].orgBelongMarketClassifyName,
          selected: false
        });
      }
      let lineIndex = null;
      let classifyObj = {};
      if (this.$route.query.businessOnlineId) {
        classifyObj = this.orgBelongMarketClassifys.find(
          x => x.orgBelongMarketClassify === this.$route.query.businessOnlineId
        );
        if (classifyObj) {
          this.lineColumns.forEach((item, index) => {
            if (item.value === classifyObj.orgBelongMarketClassifyName) {
              lineIndex = index;
            }
          });
        }
      }
      if (lineIndex !== null) {
        this.lineonConfirm(this.lineColumns[lineIndex], lineIndex);
        if (
          !["OP-YG0", "OP-CG0", "OP-DJG1", "OP-ZZAO", "OP-CXFZ0"].includes(
            this.querys[0].value
          )
        ) {
          let djTypeIndex = null;
          const djTypeObj = classifyObj.djTypeList.find(
            x => x.djType === this.$route.query.djType
          );
          if (djTypeObj) {
            this.djTypeColumns.forEach((item, index) => {
              if (item.value === djTypeObj.djTypeName) {
                djTypeIndex = index;
              }
            });
          }
          if (djTypeIndex !== null) {
            this.typeonConfirm(this.djTypeColumns[djTypeIndex], djTypeIndex);
          }
        }
      } else if (!this.isAgent) {
        this.lineonConfirm(this.lineColumns[0], 0);
      }
    }
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (!from.name || from.name === "home") {
        vm.loadInitData();
      }
    });
  }
};
</script>
<style scoped>
.condition {
  height: 100%;
  width: 100%;
  background-color: #f5f5f5;
}
.djContent {
  height: calc(100vh - 46px - 73px);
  overflow: scroll;
}
div >>> .van-cell:not(:last-child)::after {
  position: absolute;
  box-sizing: border-box;
  content: " ";
  pointer-events: none;
  right: 0;
  bottom: 0;
  left: 0px !important;
  border-bottom: 1px solid #ebedf0;
  -webkit-transform: scaleY(0.5);
  transform: scaleY(0.5);
}

div >>> .van-field__label {
  color: rgba(0, 0, 0, 1);
  -webkit-box-flex: 0;
  -webkit-flex: none;
  flex: none;
  box-sizing: border-box;
  width: 80px;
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
.name {
  font-size: 15px;
  color: rgba(0, 0, 0, 1);
  font-weight: bold;
  padding: 12px 16px 18px 24px;
  margin-top: 12px;
  background-color: white;
}
.default {
  color: #323233;
  background-color: #f5f5f5;
  border: 1px solid #ebedf0;
  width: 100%;
  margin-bottom: 15px;
  text-align: center;
  padding: 8px 14px;
  border-radius: 50px;
  box-sizing: border-box;
}
.is-select {
  color: #fff;
  background-color: rgba(255, 127, 38, 1);
  border: 1px solid rgba(255, 127, 38, 1);
}
.content {
  flex: 1;
  overflow: auto;
  background-color: white;
}
.btn-content {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 73px;
  background: #ffffff;
}
.start-dj {
  margin: 12px;
  font-size: 18px;
  width: calc(100% - 24px);
  background-color: rgba(255, 127, 38, 1);
  border-color: rgba(255, 127, 38, 1);
  padding: 12px;
  border-radius: 4px;
}
.ellipsis {
  display: inline-block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  width: 100%;
}
.redClass {
  color: red;
  font-size: 12px;
  padding: 5px 10px 0 10px;
}
</style>
