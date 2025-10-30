<template>
  <UcUserSelector
    ref="UcUserSelector"
    v-model="value"
    :isDialog="isDialog"
    :validate="validate"
    :name="name"
    :placeholder="placeholder"
    :permission="permission"
    :single="single"
    :config="config"
    :data="data"
    :table-columns="tableColumns"
    :pagination="pagination"
    :orgs="orgs"
    :load-org-tree="loadOrgTree"
    :append-to-body="appendToBody"
    @load="handleLoad"
    @valueChange="valueChange"
    @loadOrgUser="loadOrgUser"
    @onConfirm="onConfirm"
    select-label="name"
    quick-search-props="name,account,email"
  />
</template>
<script>
import utils from "@/hotent-ui-util.js";
import UcUserSelector from "@/components/ucenterSelector/UcUserSelector.vue";
import { Loading } from "element-ui";
export default {
  name: "eip-user-selector",
  props: {
    validate: [String, Object],
    value: [String, Object],
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    excludeUserNoList: {
      type: Array,
      default: () => []
    },
    config: Object,
    isDialog: {
      type: Boolean,
      default: false
    },
    appendToBody: {
      type: Boolean,
      default: false
    },
    resultArray: {
      type: Boolean,
      default: false
    },
    selectCurrent: Boolean,
    departmentId: String,
    canConfirm: {
      type: Boolean,
      default: false
    }
  },
  components: { UcUserSelector },
  data() {
    return {
      data: [],
      orgs: [],
      departmentIdList: [],
      tableColumns: [
        { prop: "name", label: "名称", width: "120" },
        { prop: "account", label: "账号", width: "120" },
        { prop: "mobile", label: "电话", width: "120" },
        { prop: "departmentName", label: "部门名称", width: "260" },
        { prop: "positionName", label: "岗位名称", width: "260" }
      ],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0,
        showTotal: true
      }
    };
  },
  mounted() {
    // 没有值而且需要显示当前用户
    if (!this.value && this.selectCurrent) {
      let user = null;
      if (this.$store.state.login.currentUser == null) {
        this.$store
          .dispatch("user/loadCurrentUserDetail")
          .then(currentUserDetail => {
            user = currentUserDetail.user;
          })
          .then(() => {
            this.initCurrentValue(user);
          });
      } else {
        user = this.$store.state.login.currentUser;
        this.initCurrentValue(user);
      }
    }
    this.loadOrgTree();
  },
  methods: {
    initCurrentValue(user) {
      this.$emit("input", user.name);
      // 同时更新绑定的字段
      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("id")) {
          utils.setValueByConfigKey(this, this.config, "id", user.id);
        }
        // 配置了fullname的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("fullname")) {
          utils.setValueByConfigKey(this, this.config, "fullname", user.name);
        }
        // 配置了account的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("account")) {
          utils.setValueByConfigKey(this, this.config, "account", user.account);
        }
        if (this.config.hasOwnProperty("departmentName")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "departmentName",
            user.departmentName
          );
        }
        if (this.config.hasOwnProperty("departmentId")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "departmentId",
            user.departmentId
          );
        }
        if (this.config.hasOwnProperty("departmentSuperName")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "departmentSuperName",
            user.departmentSuperName
          );
        }
        if (this.config.hasOwnProperty("departmentSuperId")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "departmentSuperId",
            user.departmentSuperId
          );
        }
      }
    },
    getChildrenIds(data) {
      if (data.children) {
        // data.children.forEach(element => {
        //   this.departmentIdList.push(element.id);
        //   this.getChildrenIds(element);
        // });
      }
    },
    handleLoad(param, cb) {
      if (param.treeNode) {
        this.departmentIdList = [param.treeNode.id];
        this.getChildrenIds(param.treeNode);
      }
      this.loadUserData(param, cb);
    },
    loadUserData(param, cb) {
      let searchStr = "";
      if (param.querys && param.querys.length > 0) {
        searchStr = param.querys[0].value;
      }
      if (param.pageBean) {
        this.pagination.page = param.pageBean.page;
        this.pagination.pageSize = param.pageBean.pageSize;
      }
      let _params = {
        departmentId: this.departmentId,
        searchStr: searchStr,
        orgId: "1",
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize,
        excludeUserNoList: [...this.excludeUserNoList, "op.00001", "op.00016"]
      };
      if (
        this.departmentIdList.length > 0 &&
        this.departmentIdList[0] != "-1"
      ) {
        _params.regexpDepartmentId = this.departmentIdList[0];
      }
      if (
        !_params.departmentId &&
        !_params.searchStr &&
        !_params.regexpDepartmentId
      ) {
        cb();
        return;
      }
      let loadingInstance = Loading.service();
      this.$http
        .post("${ucenterapi}/internal/user/getUserPageListByConToPost", _params)
        .then(resp => {
          loadingInstance.close();
          let result = resp.data.data;
          if (result) {
            this.data = result.records.filter(
              x => x.account.toLocaleLowerCase() !== "op.00001"
            );
            this.pagination.page = result.current;
            this.pagination.pageSize = result.size;
            this.pagination.total = result.total;
          }
        })
        .finally(() => {
          loadingInstance.close();
          cb();
        });
    },
    valueChange(value) {
      if (!this.resultArray) {
        this.$emit("input", value);
      }
    },
    onConfirm(selection) {
      if (this.resultArray || this.canConfirm) {
        this.$emit("onConfirm", selection, this.name);
      }
    },
    loadOrgTree(node, resolve) {
      this.loading = true;
      this.$http
        .post("${ucenterapi}/internal/org/getOrganizationalStructureList", {
          orgType: "OPPEIN",
          type: "department"
        })
        .then(rep => {
          let departmentList = utils.tile2nest(
            rep.data.data.departmentList,
            "id",
            "superiorId",
            "children"
          );
          this.orgs = [
            {
              name: "欧派家居集团",
              id: "-1",
              superiorId: "-1",
              children: departmentList
            }
          ];
          this.loading = false;
        })
        .catch(function(error) {});
    },
    loadOrgUser(org) {
      // 根据组织获取用户
      this.handleLoad({ treeNode: org }, () => {});
    },
    showUcUserSelector() {
      this.$refs.UcUserSelector.clear();
      this.$refs.UcUserSelector.showDialog();
    }
  }
};
</script>
