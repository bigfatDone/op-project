<template>
  <el-form ref="form" :model="form" label-width="120px" inline>
    <el-form-item label="所属事业部">
      <el-select
        v-model="classifyItem"
        placeholder="请选择事业部"
        value-key="businessOnlineId"
      >
        <el-option
          v-for="(list, index) in select.classidyLists"
          :key="index"
          :label="transLateClassify(list)"
          :value="list"
        ></el-option>
      </el-select>
    </el-form-item>
    <el-form-item label="填报类型">
      <el-select v-model="form.type" placeholder="填报类型">
        <el-option
          v-for="(list, index) in select.typeLists"
          :key="index"
          :label="transLateType(list.businessType)"
          :value="list.businessType"
        ></el-option>
      </el-select>
    </el-form-item>
    <el-form-item label="所属流程">
      <el-select
        v-model="flowItem"
        placeholder="所属流程"
        value-key="flowDefKey"
      >
        <el-option
          v-for="(list, index) in select.flowLists"
          :key="index"
          :label="list.flowDefName"
          :value="list"
        ></el-option>
      </el-select>
    </el-form-item>
  </el-form>
</template>
<script>
import subsidyMixin from "../../views/subsidy/subsidyMixin";
export default {
  mixins: [subsidyMixin],
  data() {
    return {
      form: {
        classify_code: "",
        classify_name: "",
        type: "",
        type_name: "",
        process_name: "",
        process_key: "",
        status: 0,
        deleted: 0,
        process_type: 0,
        bo_alias: "",
        form_key: ""
      },
      classifyItem: null,
      flowItem: null,
      select: {
        classidyLists: [],
        typeLists: [],
        flowLists: []
      },
      params: {
        businessOnlineId: "",
        businessType: "",
        flowDefKey: ""
      },
      processType: "",
      relationshipLists: []
    };
  },
  watch: {
    classifyItem(val) {
      if (val) {
        this.reset();
        this.getShopFlowSelect("classify");
      }
    },
    "form.type"(val) {
      if (val !== "") {
        switch (val) {
          case 1:
            this.form.type_name = "营销补贴";
            break;
          default:
            break;
        }
        this.getShopFlowSelect("businessType");
      }
    },
    flowItem(val) {
      if (val.flowDefKey !== undefined) {
        this.form.process_name = val.flowDefName;
        this.form.process_key = val.flowDefKey;
        this.form.bo_alias = val.boAlias;
        this.form.classify_code = val.businessOnlineId;
        this.form.classify_name = this.transLateClassify(val);
        this.form.form_key = val.formKey;
        this.form.process_type = val.processType;
        this.form.type_name = this.transLateType(val.businessType);
        this.form.status = 1;
        this.form.deleted = 0;
        this.$emit("sentActionForm", this.form);
      }
    }
  },
  methods: {
    handleClick() {
      this.$router.push({
        path: `activityPage/${this.formKey}/add`,
        query: {
          startFlow: false
        }
      });
    },
    // 获取营销补贴维护关系
    getShopFlowSelect(slelectType) {
      var _this = this;
      this.$store
        .dispatch("subsidyMarketing/shopFlowSelectListJson", this.params)
        .then(res => {
          if (res.status === 200) {
            let classifyList = [];
            if (!slelectType) {
              this.relationshipLists = res.data.value;
              classifyList = res.data.value;
              _this.select.classidyLists = reduceFn(
                classifyList,
                "businessOnlineId"
              );
            }
            let typeList = [];
            if (slelectType === "classify") {
              typeList = this.relationshipLists.filter(
                item =>
                  item.businessOnlineId === this.classifyItem.businessOnlineId
              );
              _this.select.typeLists = reduceFn(typeList, "businessType");
            }
            // 按事业部过滤数据权限
            const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
            let allBelongClassify = userInfo.allBelongClassify;
            if (
              !userInfo.authorities.some(
                val =>
                  val.authority === "asspAdmin" ||
                  val.authority === "asspSysAdmin" ||
                  val.authority === "asspGroupAdmin"
              )
            ) {
              // 将欧伯尼事业部转化成木门
              if (allBelongClassify.indexOf("OP-MM0") < 0) {
                let index = allBelongClassify.findIndex(x => x === "OP-OBN0");
                if (index > -1) {
                  allBelongClassify.splice(index, 1, "OP-MM0");
                }
              }
              let classifyLists = _this.select.classidyLists;
              let belonClassify = [];
              allBelongClassify.forEach(item => {
                belonClassify = [
                  ...classifyLists.filter(val => val.businessOnlineId === item)
                ].concat(belonClassify);
              });
              _this.select.classidyLists = belonClassify;
              console.log(_this.select.classidyLists);
            }
            let flowList = [];
            if (slelectType === "businessType") {
              flowList = this.relationshipLists.filter(
                item =>
                  item.businessType === _this.form.type &&
                  item.businessOnlineId === this.classifyItem.businessOnlineId
              );
              _this.select.flowLists = reduceFn(flowList, "flowDefKey");
            }
          }
          // 数组对象去重
          function reduceFn(params, attr) {
            var result = [];
            var obj = {};
            for (var i = 0; i < params.length; i++) {
              if (!obj[params[i][attr]]) {
                result.push(params[i]);
                obj[params[i][attr]] = true;
              }
            }
            return result;
          }
        });
    },
    reset() {
      this.select.typeLists = [];
      this.select.flowLists = [];
      Object.keys(this.form).forEach(key => {
        this.form[key] = "";
      });
      this.flowItem = {};
      this.transLateType(null);
    }
  },
  created() {
    this.getShopFlowSelect();
  }
};
</script>
<style lang="scss" scoped></style>
