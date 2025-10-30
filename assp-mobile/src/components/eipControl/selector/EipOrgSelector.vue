<template>
  <mobile-org-selector
    v-model="value"
    :validate="validate"
    :name="name"
    :placeholder="placeholder"
    :permission="permission"
    :single="single"
    :backAttr="backAttr"
    :config="config"
    :data="data"
    :table-columns="tableColumns"
    :pagination="pagination"
    :demensions="demensions"
    :default-demension="defaultDemension"
    :orgs="orgs"
    :load-org-tree="loadOrgTree"
    :append-to-body="appendToBody"
    @load="handleLoad"
    @valueChange="valueChange"
    @changeDemension="changeDemension"
    @loadDemensions="loadDemensions"
    @loadOrgs="loadOrgs"
    select-label="name"
    quick-search-props="name,code"
  />
</template>
<script>
import utils from "@third-part/hotent-ui/src/utils.js";
import MobileOrgSelector from "./common/MobileOrgSelector.vue";

export default {
  name: "eip-org-selector",
  components: { MobileOrgSelector },
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    backAttr: String,
    config: Object,
    appendToBody: {
      type: Boolean,
      default: true
    },
    selectCurrent: Boolean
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
      orgLength: 0
    };
  },
  mounted() {
    this.$nextTick(() => {
      // 没有值而且需要显示当前组织
      if (!this.value && this.selectCurrent) {
        let org = null;
        if (this.$store.state.user.currentOrgDetail == null) {
          this.$store
            .dispatch("user/loadCurrentUserDetail")
            .then(currentOrgDetail => {
              for (let key in currentOrgDetail.org) {
                org = currentOrgDetail.org[key];
              }
            })
            .then(() => {
              this.initCurrentOrg(org);
            });
        } else {
          for (let key in this.$store.state.user.currentUserDetail.org) {
            org = this.$store.state.user.currentUserDetail.org[key];
          }
          this.initCurrentOrg(org);
        }
      }
    });
  },
  methods: {
    initCurrentOrg(org) {
      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("id")) {
          utils.setValueByConfigKey(this, this.config, "id", org.orgId);
        }
        // 配置了code的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("code")) {
          utils.setValueByConfigKey(this, this.config, "code", org.orgCode);
        }
        // 配置了name的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("name")) {
          utils.setValueByConfigKey(this, this.config, "name", org.orgName);
        }
      }
      setTimeout(() => {
        this.$emit("input", org.orgName);
      });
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
        orgId: "1"
      };
      if (param && param.pageBean) {
        conQry.pageNo = param.pageBean.page;
        conQry.pageSize = param.pageBean.pageSize;
        if (param.querys.length > 0) {
          conQry.searchStr = param.querys[0].value;
        }
      }
      if (
        !conQry.regexpDepartmentParentId &&
        !conQry.searchStr &&
        (!conQry.orgId || conQry.orgId == "1")
      ) {
        cb();
        return;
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
    valueChange(value) {
      this.$emit("input", value);
    },
    loadOrgTree(node, resolve) {
      if (node && node.data && node.data.isParent) {
        if (node.data.children) {
          resolve(node.data.children);
        } else {
          this.$http
            .post("${uc}/api/org/v1/orgs/getByParentAndDem", {
              demId: node.data.demId,
              parentId: node.data.id
            })
            .then(function(rep) {
              resolve(rep.data);
            })
            .catch(function(error) {});
        }
      } else {
        resolve([]);
      }
    },
    changeDemension(currentDemensionId) {
      // 维度改变 重新获取组织
      let _this = this;
      this.$http
        .post("${uc}/api/org/v1/orgs/getByParentAndDem", {
          demId: currentDemensionId
        })
        .then(function(rep) {
          _this.orgs = utils.tile2nest(rep.data);
        })
        .catch(function(error) {});
    },
    loadOrgs(org) {
      // 获取当前组织及下级组织
      let queryFilter = {
        pageBean: this.pagination,
        querys: []
      };
      let query = {
        property: "path",
        value: org.path,
        group: "main",
        operation: "RIGHT_LIKE",
        relation: "AND"
      };
      queryFilter.querys.push(query);
      this.handleLoad(queryFilter, () => {});
    },
    loadDemensions() {
      if (this.demensions.length == 0) {
        let _this = this;
        this.$http
          .get("${uc}/api/demension/v1/dems/getAll")
          .then(function(rep) {
            let data = rep.data;
            _this.demensions = data;
            _this.defaultDemension = data[0].id;
          })
          .catch(function(error) {});
      }
    }
  }
};
</script>
