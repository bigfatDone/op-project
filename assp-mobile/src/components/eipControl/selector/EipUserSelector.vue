<template>
  <UcUserSelector
    v-model="value"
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
import utils from "@third-part/hotent-ui/src/utils.js";
import UcUserSelector from "@/components/ucenterSelector/UcUserSelector.vue";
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
    appendToBody: {
      type: Boolean,
      default: true
    },
    resultArray: {
      type: Boolean,
      default: false
    },
    selectCurrent: Boolean,
    departmentId: String
  },
  components: { UcUserSelector },
  data() {
    return {
      data: [],
      orgs: [],
      departmentIdList: [],
      tableColumns: [
        { prop: "name", label: "名称" },
        { prop: "account", label: "账号" },
        { prop: "departmentName", label: "部门名称" }
      ],
      pagination: {
        page: 1,
        pageSize: 10,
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
      this.$emit("input", user.fullname);
      // 同时更新绑定的字段
      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("id")) {
          utils.setValueByConfigKey(this, this.config, "id", user.id);
        }
        // 配置了fullname的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("fullname")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "fullname",
            user.fullname
          );
        }
        // 配置了account的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("account")) {
          utils.setValueByConfigKey(this, this.config, "account", user.account);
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
      this.pagination.page = param.pageBean.page;
      this.pagination.pageSize = param.pageBean.pageSize;
      this.$http
        .post("${ucenterapi}/internal/user/getUserPageListByConToPost", {
          departmentId: this.departmentId,
          orgId: "1",
          searchStr: searchStr,
          pageNo: this.pagination.page,
          pageSize: this.pagination.pageSize,
          excludeUserNoList: [...this.excludeUserNoList, "op.00001", "op.00016"]
        })
        .then(resp => {
          let result = resp.data.data;
          this.data = result.records;
          this.pagination.page = result.current;
          this.pagination.pageSize = result.size;
          this.pagination.total = result.total;
        })
        .finally(() => {
          cb();
        });
    },
    valueChange(value) {
      if (!this.resultArray) {
        this.$emit("input", value);
      }
    },
    onConfirm(selection) {
      if (this.resultArray) {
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
    }
  }
};
</script>
