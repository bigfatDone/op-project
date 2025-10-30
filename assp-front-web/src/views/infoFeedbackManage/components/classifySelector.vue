<template>
  <ht-select
    v-model="businessOnlineId"
    :permission="permission"
    :style="styleStr"
    :class="className"
    :options="marketClassify"
    :props="{
      key: 'orgBelongMarketClassify',
      value: 'orgBelongMarketClassifyName'
    }"
    :placeholder="placeholder"
    :filterable="filterable"
    :clearable="!isDefaultShow"
  />
</template>
<script>
import utils from "@/utils.js";
import req from "@/request.js";
import { mapState } from "vuex";
export default {
  model: {
    prop: "value",
    event: "input"
  },
  props: {
    value: String,
    type: {
      //用户角色类型 1个人，0非个人
      type: Number,
      default: 0
    },
    permission: {
      type: String,
      default: "w"
    },
    styleStr: {
      type: String,
      default: ""
    },
    className: {
      type: String,
      default: ""
    },
    placeholder: {
      type: String,
      default: "请选择事业部"
    },
    filterable: {
      type: Boolean,
      default: false
    },
    defaultShow: {
      type: Boolean,
      default: false
    },
    classifyList: Array, //事业线及点将类型
    updateClassify: Function,
    filterOptions: Function, //筛选选项
    classifyType: {
      type: String,
      default: ""
    }
  },
  computed: {
    businessOnlineId: {
      get: function() {
        return this.value;
      },
      set: function(val) {
        this.$emit("input", val);
      }
    }
  },
  data() {
    const currentUser = this.$currentUser.currentUser();
    const roleList = this.getRoleList(currentUser);
    const userType = this.getUserType(roleList);
    const isDefaultShow = this.getDefaultShow(userType);
    return {
      BSClassify: [], //建店关系
      BSClassifyList: [], //建店关系
      marketClassify: [],
      lineList: [],
      lineListName: [],
      roleList: roleList,
      userType: userType,
      queryType: 2,
      isDefaultShow: isDefaultShow
    };
  },
  mounted() {
    if (this.classifyList && this.classifyList.length) {
      this.marketClassify = this.formatList(utils.deepClone(this.classifyList));
    } else {
      let ajaxUrl = "ucenterDic/getInfoFeedbackClassify";
      if (this.classifyType === "infoManage") {
        ajaxUrl = "ucenterDic/getInfoFeedbackInfoManageClassify";
      }
      this.$store.dispatch(ajaxUrl).then(resp => {
        var BSClassifyList = [];
        this.BSClassify = resp.map(item => {
          BSClassifyList.push({
            orgBelongMarketClassify: item.belongMarketClassify,
            orgBelongMarketClassifyName: item.belongMarketClassifyName
          });
          return item.belongMarketClassify;
        });
        this.BSClassifyList = BSClassifyList;
        this.$store
          .dispatch("ucenterDic/getBSMyClassify", this.queryType)
          .then(async resp => {
            this.marketClassify = this.formatList(resp);
            await this.setVirtualClassify();
            if (
              [
                "asspinformationDepartmentAdmin",
                "asspdataadministrator"
              ].includes(this.userType)
            ) {
              this.$store
                .dispatch("ucenterDic/getBSMyOrgClassify")
                .then(resp1 => {
                  this.lineList = this.formatOrgList(resp1);
                  this.lineListName = this.formatOrgListName(resp1);
                  this.initData();
                });
            } else {
              this.initData();
            }
          });
      });
    }
  },
  methods: {
    setVirtualClassify() {
      const currentUser = this.$currentUser.currentUser();
      if (currentUser && currentUser.allBelongClassify && currentUser.allBelongClassify.length) {
        currentUser.allBelongClassify.forEach(item => {
          this.BSClassifyList.forEach(item1 => {
            if (item1.orgBelongMarketClassify === item) {
              const classify = this.marketClassify.find(item2 => item2.orgBelongMarketClassify === item);
              if (!classify) {
                this.marketClassify.push({
                  orgBelongMarketClassify: item,
                  orgBelongMarketClassifyName: item1.orgBelongMarketClassifyName
                });
              }
            }
          });
        });
      }
    },
    initData() {
      if (this.userType === "isAdmin") {
        this.marketClassify = this.BSClassifyList;
      }
      this.updateClassify &&
        this.updateClassify(
          this.marketClassify,
          this.userType,
          !this.isDefaultShow,
          this.lineList,
          this.lineListName
        );
      if (this.isDefaultShow && this.marketClassify[0]) {
        this.businessOnlineId = this.marketClassify[0].orgBelongMarketClassify;
      }
    },
    formatList(list) {
      var newList = [];
      list.forEach(item => {
        if (this.BSClassify.indexOf(item.orgBelongMarketClassify) != -1) {
          newList.push(item);
        }
      });
      if (this.filterOptions) {
        newList = this.filterOptions(newList);
      }
      return newList;
    },
    formatOrgList(list) {
      if (!list || !list.length) return [];
      return list.map(item => {
        return item.id;
      });
    },
    formatOrgListName(list) {
      if (!list || !list.length) return [];
      return list.map(item => {
        return item.name;
      });
    },
    getSelectData() {
      if (!this.businessOnlineId)
        return {
          orgBelongMarketClassify: "",
          orgBelongMarketClassifyName: ""
        };
      return {
        orgBelongMarketClassify: this.businessOnlineId,
        orgBelongMarketClassifyName: this.filterItem(
          this.marketClassify,
          this.businessOnlineId,
          "orgBelongMarketClassify",
          "orgBelongMarketClassifyName"
        )
      };
    },
    filterItem(list, value, attr, backAttr) {
      if (!list) return "";
      for (let i = 0; i < list.length; i++) {
        if (list[i][attr] == value) {
          return list[i][backAttr];
        }
      }
      return "";
    },
    getRoleList(currentUser) {
      if (!currentUser) return [];
      const roleList = currentUser.authorities;
      if (!roleList || !roleList.length) return [];
      return roleList.map(item => {
        return item.authority;
      });
    },
    getUserType(roleList) {
      if (!roleList.length) return "";
      if (
        roleList.indexOf("asspAdmin") !== -1 ||
        roleList.indexOf("asspSysAdmin") !== -1 ||
        roleList.indexOf("asspGroupAdmin") !== -1 ||
        roleList.indexOf("asspxinxichaojiAdmin") !== -1
      )
        return "isAdmin";
      if (roleList.indexOf("asspinformationmarketClassifyManager") !== -1)
        return "asspinformationmarketClassifyManager";
      if (roleList.indexOf("asspinformationDepartmentAdmin") !== -1)
        return "asspinformationDepartmentAdmin";
      if (roleList.indexOf("asspdataadministrator") !== -1)
        return "asspdataadministrator";
      return "";
    },
    getDefaultShow(userType) {
      return userType !== "isAdmin" || this.defaultShow;
    }
  }
};
</script>
