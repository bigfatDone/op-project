<template>
  <UcOrgSelector
    v-model="value"
    :validate="validate"
    :name="name"
    :placeholder="placeholder"
    :permission="permission"
    :single="single"
    :disabled="disabled"
    :config="config"
    :data="data"
    :table-columns="tableColumns"
    :pagination="pagination"
    :orgs="orgs"
    :append-to-body="appendToBody"
    @load="handleLoad"
    @loadOrgs="loadOrgs"
    @valueChange="valueChange"
    select-label="name"
    quick-search-props="name,code"
    @onConfirm="onConfirm"
    @handleRemove="handleRemove"
  />
</template>
<script>
import utils from "@/hotent-ui-util.js";
import UcOrgSelector from "@/components/ucenterSelector/UcOrgSelector.vue";

export default {
  name: "ucenter-org-selector",
  components: { UcOrgSelector },
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    disabled: Boolean,
    config: Object,
    isAuthority: {
      type: Boolean,
      default: false
    },
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      data: [],
      demensions: [],
      defaultDemension: "",
      orgs: [],
      tableColumns: [
        { prop: "name", label: "名称" },
        { prop: "no", label: "编码" },
        { prop: "parentIdsName", label: "路径" }
      ],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      orgLength: 0,
      departmentIdList: [],
      selectedOrg: { orgId: "1" }
    };
  },
  mounted() {
    this.loadOrgTree();
  },
  methods: {
    handleRemove(data) {
      this.$emit("handleRemove", data);
    },
    onConfirm(data) {
      this.$emit("onConfirm", data);
    },
    getChildrenIds(data) {
      if (data.children) {
        data.children.forEach(element => {
          this.departmentIdList.push(element.id);
          this.getChildrenIds(element);
        });
      }
    },
    handleLoad(param, cb) {
      if (!this.departmentIdList) {
        cb();
      }
      let _this = this;
      let conQry = {
        pageNo: 1,
        pageSize: 50,
        orgType: "OPPEIN",
        type: "department",
        regexpDepartmentParentId: this.selectedOrg.id,
        orgId: this.selectedOrg.orgId
      };
      if (param && param.pageBean) {
        conQry.pageNo = param.pageBean.page;
        conQry.pageSize = param.pageBean.pageSize;
        if (param.querys.length > 0) {
          conQry.searchStr = param.querys[0].value;
        }
      }
      this.$http
        .post(
          "${ucenterapi}/internal/department/getDepartmentPageListByConToPost",
          conQry
        )
        .then(function(response) {
          let data = response.data.data;
          _this.data = data.records;
          _this.pagination.page = data.current;
          _this.pagination.pageSize = data.pageSize;
          _this.pagination.total = data.total;
        })
        .finally(err => {
          cb && cb();
        });
    },
    loadOrgTree() {
      this.loading = true;

      // orgBelongMarketClassifyList:['OP-YG0','OP-CG0']
      let querys = {
        orgType: "OPPEIN",
        type: "department"
      };
      if (this.isAuthority) {
        let orgBelongMarketClassifyList = [];
        const user = sessionStorage.getItem("currentUser");
        if (user) {
          const iUser = JSON.parse(user);
          var isAdmin = iUser.authorities.findIndex(v => {
            return v.authority == "asspAdmin";
          });
          if (isAdmin != -1) {
            orgBelongMarketClassifyList = ["OP-YG0", "OP-CG0"];
          } else {
            orgBelongMarketClassifyList[iUser.attributes.businessLineId];
          }
        }
        if (orgBelongMarketClassifyList.length > 0) {
          querys.orgBelongMarketClassifyList = orgBelongMarketClassifyList;
        }
      }
      this.$http
        .post(
          "${ucenterapi}/internal/org/getOrganizationalStructureList",
          querys
        )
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
    valueChange(value) {
      /*this.$emit("input", value);*/
    },
    loadOrgs(org) {
      this.selectedOrg = org;
      this.departmentIdList.push(org.id);
      this.getChildrenIds(org);

      this.handleLoad();
    }
  }
};
</script>
