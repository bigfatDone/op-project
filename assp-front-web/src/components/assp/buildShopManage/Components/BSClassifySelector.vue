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
    :multiple="multiple"
  />
</template>
<script>
import utils from "@/utils.js";
import req from "@/request.js";
import { mapState } from "vuex";
export default {
  props: {
    value: String,
    type: {
      //用户角色类型 1个人，0非个人
      type: Number,
      default: 0
    },
    isGetAll: {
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
    multiple: {
      type: Boolean,
      default: false
    },
    defaultShow: {
      //是否默认展示，1展示， 0不展示，auto 自动
      type: String,
      default: "auto"
    },
    classifyList: Array, //事业线及点将类型
    updateClassify: Function,
    filterOptions: Function //筛选选项
  },
  computed: {
    businessOnlineId: {
      get: function () {
        return this.value;
      },
      set: function (val) {
        this.$emit("input", val);
      }
    }
  },
  data() {
    const currentUser = this.$currentUser.currentUser();
    const roleList = this.getRoleList(currentUser);
    const userType = this.getUserType(roleList);
    const isDefaultShow = this.getDefaultShow(userType);
    var queryType = 1;
    if (this.type) {
      queryType =
        currentUser &&
        currentUser.attributes &&
        currentUser.attributes.departmentType == "oppein"
          ? userType
            ? 3
            : 2
          : 0;
    }
    return {
      BSClassify: [], //建店关系
      BSClassifyList: [], //建店关系
      marketClassify: [],
      BSMyOrgClassify: [],
      roleList: roleList,
      userType: userType,
      queryType: queryType,
      isDefaultShow: isDefaultShow
    };
  },
  mounted() {
    if (this.classifyList && this.classifyList.length) {
      this.marketClassify = utils.deepClone(this.classifyList);
    } else {
      this.$store.dispatch("ucenterDic/getBSClassify").then(resp => {
        var BSClassifyList = [];
        this.BSClassify = resp.map(item => {
          BSClassifyList.push({
            orgBelongMarketClassify: item.belongMarketClassify,
            orgBelongMarketClassifyName: item.belongMarketClassifyName
          });
          return item.belongMarketClassify;
        });
        this.BSClassifyList = BSClassifyList;
        if (this.isGetAll) {
          this.marketClassify = this.BSClassifyList;
          this.initData();
          return;
        }
        this.$store
          .dispatch("ucenterDic/getBSMyClassify", this.queryType)
          .then(resp2 => {
            if (this.userType == "asspDepartmentAdmin" && !this.type) {
              this.$store
                .dispatch("ucenterDic/getBSMyOrgClassify")
                .then(resp1 => {
                  this.BSMyOrgClassify = this.formatOrgList(resp1);
                  this.marketClassify = this.BSMyOrgClassify.length
                    ? this.formatList(resp2)
                    : [];
                  this.initData();
                });
            } else {
              this.marketClassify = this.formatList(resp2);
              this.initData();
            }
          });
      });
    }
  },
  methods: {
    initData() {
      if (this.type && !this.marketClassify.length) {
        this.marketClassify = this.BSClassifyList;
      }
      this.updateClassify &&
        this.updateClassify(
          this.marketClassify,
          this.BSMyOrgClassify,
          this.userType,
          !this.isDefaultShow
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
      if (
        [
          "asspbuildastoreAdmin",
          "marketClassifyManager",
          "asspDepartmentAdmin"
        ].indexOf(this.userType) != -1
      ) {
        let hasCG = false,
          hasWY = false;
        newList.forEach(item => {
          if (item.orgBelongMarketClassify == "OP-CG0") {
            hasCG = true;
          } else if (item.orgBelongMarketClassify == "OP-WY0") {
            hasWY = true;
          }
        });
        if (hasCG && !hasWY) {
          newList.push({
            orgBelongMarketClassify: "OP-WY0",
            orgBelongMarketClassifyName: "欧派卫浴营销线"
          });
        }
      }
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
        roleList.indexOf("asspAdmin") != -1 ||
        roleList.indexOf("asspSysAdmin") != -1 ||
        (roleList.indexOf("asspGroupAdmin") != -1 &&
          roleList.indexOf("asspbuildastoreAdmin") != -1)
      )
        return "isAdmin";
      if (roleList.indexOf("asspGroupAdmin") != -1) return "asspGroupAdmin";
      if (roleList.indexOf("asspbuildastoreAdmin") != -1)
        return "asspbuildastoreAdmin";
      if (roleList.indexOf("marketClassifyManager") != -1)
        return "marketClassifyManager";
      if (roleList.indexOf("asspDepartmentAdmin") != -1)
        return "asspDepartmentAdmin";
      if (roleList.indexOf("asspThepersonresponsiblefor") != -1)
        return "asspThepersonresponsiblefor";
      return "";
    },
    getDefaultShow(userType) {
      if (this.defaultShow == "1") return true;
      if (this.defaultShow == "0") return false;
      return userType == "isAdmin" || this.type ? false : true;
    }
  }
};
</script>
