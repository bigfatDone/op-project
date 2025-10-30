<template>
  <ht-select
    class="classifySelector"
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
import projectMixins from "../mixins/index";
export default {
  mixins: [projectMixins],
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
    showAllClassify: {
      type: Boolean,
      default: false
    },
    isList: {
      type: Boolean,
      default: true
    },
    classifyList: Array, //事业线及点将类型
    updateClassify: Function,
    filterOptions: Function, //筛选选项
    multiple: {
      type: Boolean,
      default: false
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
      eleClassifyList: [], //建店关系
      marketClassify: [],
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
      this.$store
        .dispatch("ucenterDic/getInfoFeedbackInfoManageClassify")
        .then(resp => {
          var eleClassifyList = [];
          resp.map(item => {
            eleClassifyList.push({
              orgBelongMarketClassify: item.belongMarketClassify,
              orgBelongMarketClassifyName: item.belongMarketClassifyName
            });
            return item.belongMarketClassify;
          });
          this.eleClassifyList = eleClassifyList;
          if (this.userType === "isClassifyAdmin") {
            this.$store
              .dispatch("ucenterDic/getBSMyClassify", this.queryType)
              .then(resp => {
                this.marketClassify = this.formatList(resp);
                this.initData();
              });
          } else {
            this.marketClassify = [];
            this.initData();
          }
        });
    }
  },
  methods: {
    initData() {
      if (this.userType === "isAdmin" || this.showAllClassify) {
        this.marketClassify = this.eleClassifyList;
      }
      this.updateClassify &&
        this.updateClassify(
          this.marketClassify,
          this.userType,
          !this.isDefaultShow
        );
      if (this.isDefaultShow && this.marketClassify[0] && this.isList) {
        this.businessOnlineId = this.marketClassify[0].orgBelongMarketClassify;
      }
    },
    formatList(list) {
      var newList = [];
      const classifyKey = [];
      this.eleClassifyList.forEach(item => {
        classifyKey.push(item.orgBelongMarketClassify);
      });
      list.forEach(item => {
        if (classifyKey.indexOf(item.orgBelongMarketClassify) != -1) {
          newList.push(item);
        }
      });
      if (this.filterOptions) {
        newList = this.filterOptions(newList);
      }
      return newList;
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
        roleList.indexOf("asspdianziqianAdmin") !== -1 ||
        roleList.indexOf("asspGroupTemplateConfigurator") !== -1
      )
        return "isAdmin";
      if (
        roleList.indexOf("asspelectronicvisabusinesslineadmin") !== -1 ||
        roleList.indexOf("asspelectronicvisaDepartmentAdmin") !== -1 ||
        roleList.indexOf("asspELeSignMarketAdmin") !== -1 ||
        roleList.indexOf("asspxinxiscgliyuan") !== -1 ||
        roleList.indexOf("ASSPsignaturetemplateadministratorAmdin") !== -1
      )
        return "isClassifyAdmin";
      // if (this.$route.name === "groupEleTemplateManage" && roleList.indexOf("asspGroupTemplateConfigurator") !== -1) {
      //   return "isAdmin";
      // }
      return "";
    },
    getDefaultShow(userType) {
      return userType !== "isAdmin" || this.defaultShow;
    }
  }
};
</script>
<style lang="scss" scoped>
.classifySelector {
  max-height: 50px;
  max-width: 300px;
  overflow: scroll;
  &::-webkit-scrollbar {
    display: none;
  }
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>