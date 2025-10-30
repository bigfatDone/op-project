<template>
  <UcPositionSelector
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
    @loadPosts="loadPosts"
    @onConfirm="onConfirm"
    select-label="name"
    quick-search-props="searchStr"
    ref="UcPositionSelector"
  />
</template>
<script>
import utils from "hotent-ui/src/utils.js";
import UcPositionSelector from "@/components/ucenterSelector/UcPositionSelector.vue";

export default {
  name: "eip-post-selector",
  components: { UcPositionSelector },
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
      orgs: [],
      tableColumns: [
        { prop: "name", label: "名称" },
        { prop: "no", label: "编码" },
        { prop: "orgName", label: "所属组织" }
      ],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      orgLength: 0,
      selectedOrg: { orgId: "1" }
    };
  },
  mounted() {
    this.loadOrgTree();
  },
  methods: {
    handleLoad(param, cb) {
      let conQry = {
        pageNo: 1,
        pageSize: 50,
        orgType: "OPPEIN",
        searchStr: "",
        departmentId: this.selectedOrg.id,
        orgId: this.selectedOrg.orgId
      };
      if (param && param.pageBean) {
        conQry.pageNo = param.pageBean.page;
        conQry.pageSize = param.pageBean.pageSize;
        if (param.querys.length > 0) {
          conQry.searchStr = param.querys[0].value;
        }
      }
      if (
        !conQry.departmentId &&
        !conQry.searchStr &&
        (!conQry.orgId || conQry.orgId == "1")
      ) {
        cb();
        return;
      }
      this.$http
        .post(
          "${ucenterapi}/internal/position/getPositionPageListByConToPost",
          conQry
        )
        .then(res => {
          let result = res.data.data;
          if (result && result.records) {
            this.data = result.records;
            this.pagination.page = result.current;
            this.pagination.pageSize = result.size;
            this.pagination.total = result.total;
          }

          cb();
        }),
        error => {
          cb();
        };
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
    loadPosts(org) {
      this.selectedOrg = org;
      this.handleLoad(null, () => {});
    },
    showDialog(params) {
      this.$refs.UcPositionSelector.showDialog();
    },
    onConfirm(selection) {
      this.$emit("onConfirm", selection, this.name);
    }
  }
};
</script>
