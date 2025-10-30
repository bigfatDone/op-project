<template>
  <UcUserSelector
    v-model="value"
    is-dialog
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
    ref="UcUserSelector"
    quick-search-props="name,account,email"
  />
</template>
<script>
import utils from "hotent-ui/src/utils.js";
import UcUserSelector from "@/components/ucenterSelector/UcUserSelector.vue";
export default {
  name: "eip-user-selector",
  components: { UcUserSelector },
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    config: Object,
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      data: [],
      departmentIdList: [],
      orgs: [],
      tableColumns: [
        { prop: "name", label: "名称", width: "120" },
        { prop: "account", label: "账号", width: "120" },
        { prop: "email", label: "邮件", width: "120" },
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
    this.loadOrgTree();
  },
  methods: {
    showDialog(params) {
      this.$refs.UcUserSelector.showDialog();
    },
    getChildrenIds(data) {
      // if (data.children) {
      //   data.children.forEach(element => {
      //     this.departmentIdList.push(element.id);
      //     this.getChildrenIds(element);
      //   });
      // }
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

      let _params = {
        searchStr: searchStr,
        orgId: "1",
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize,
        excludeUserNoList: ["op.00001", "op.00016"]
      };
      if (
        this.departmentIdList.length > 0 &&
        this.departmentIdList[0] != "-1"
      ) {
        _params.regexpDepartmentId = this.departmentIdList[0];
      }
      this.$http
        .post("${ucenterapi}/internal/user/getUserPageListByConToPost", _params)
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
      this.$emit("input", value);
    },
    loadOrgTree() {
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
    onConfirm(selection) {
      this.$emit("onConfirm", selection, this.name);
      this.$emit("input", selection);
    }
  }
};
</script>
