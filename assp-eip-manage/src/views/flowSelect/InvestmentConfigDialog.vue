<template>
  <el-dialog
    :title="this.isEdit ? '编辑招商配置' : '新增招商配置'"
    :visible.sync="dialogVisible"
    :close-on-click-modal="false"
    append-to-body
    :before-close="onCancel"
    top="5vh"
  >
    <el-form ref="form" :model="form" label-width="200px" :rules="rules">
      <el-form-item label="所属事业部编码">
        {{ form.belongMarketClassify }}
      </el-form-item>
      <el-form-item label="所属事业部" prop="belongMarketClassify">
        <el-select v-model="form.belongMarketClassify" placeholder="请选择">
          <el-option
            v-for="(item, index) in businessLineList"
            :key="index"
            :value="item.key"
            :label="item.value"
            @click.native="changeBusinessLine(item.value, index)"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="招商渠道" prop="channel">
        <el-select v-model="form.channel" placeholder="请选择">
          <el-option
            v-for="item in investmentChannels"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="省级" prop="provinceCode">
        <el-select
          v-model="form.provinceCode"
          @change="val => regoinChange(val, 'province')"
          placeholder="请选择"
          clearable
          filterable
        >
          <el-option
            v-for="item in optionsList.province"
            :key="item.id"
            :label="item.name"
            :value="item.code"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="地级市" prop="cityCode">
        <el-select
          v-model="form.cityCode"
          @change="val => regoinChange(val, 'town')"
          placeholder="请选择"
          clearable
          filterable
        >
          <el-option
            v-for="item in optionsList.town"
            :key="item.id"
            :label="item.name"
            :value="item.code"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="县级" prop="countyCode">
        <el-select
          v-model="form.countyCode"
          @change="val => regoinChange(val, 'district')"
          placeholder="请选择"
          clearable
          filterable
        >
          <el-option
            v-for="item in optionsList.district"
            :key="item.id"
            :label="item.name"
            :value="item.code"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="主管理组织" required class="identity-item-bottom">
        <eipAuthSelector
          ref="eipOrgDialog1"
          v-model="mainQualifyList"
          :permissionList="orgPermissionList"
        />
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="onSubmit('form')">确认</el-button>
      <el-button @click="onCancel">取消</el-button>
    </span>
  </el-dialog>
</template>
<script>
import uc from "@/api/uc";
import req from "@/request.js";
const eipOrgSelector = () => import("@/components/selector/EipOrgSelector.vue");
const eipAuthSelector = () =>
  import("@/components/selector/EipAuthSelector.vue");
const djConfigureSubDialog = () => import("./DjConfigureSubDialog.vue");
export default {
  props: { loadParam: Object, investmentChannels: Array },
  components: { eipAuthSelector, djConfigureSubDialog, eipOrgSelector },
  data() {
    return {
      dialogVisible: false,
      isEdit: false,
      form: {
        name: "",
        belongMarketClassify: "",
        belongMarketClassifyName: "",
        channel: "",
        province: "",
        city: "",
        county: "",
        provinceCode: "",
        cityCode: "",
        countyCode: "",
        roleList: []
      },
      optionsList: {
        province: [],
        town: [],
        district: []
      },
      rules: {
        belongMarketClassify: [
          { required: true, message: "请选择所属事业部", trigger: "change" }
        ],
        channel: [
          { required: true, message: "请选择招商渠道", trigger: "change" }
        ],
        roleList: [
          { required: true, message: "请选择招商渠道", trigger: "change" }
        ]
      },
      orgPermissionList: [
        { type: "user", title: "用户" },
        { type: "pos", title: "岗位" }
      ],
      qualifytypes: ["USER", "POST"],
      qualifytypes1: ["user", "pos"],
      mainQualifyList: [],
      businessLineList: [],
      djTypeList: [],
      authorityList: [],
      loading: null
    };
  },
  watch: {
    mainQualifyList: function(newVal) {
      this.form.roleList = this.setAuthorityCandidateList(newVal);
    },
    "form.provinceCode"() {
      if (!this.loading) {
        this.form.city = "";
        this.form.county = "";
        this.form.cityCode = "";
        this.form.countyCode = "";
        this.optionsList.town = [];
        this.optionsList.district = [];
      }
    },
    "form.cityCode"() {
      if (!this.loading) {
        this.form.county = "";
        this.form.countyCode = "";
        this.optionsList.district = [];
      }
    }
  },
  methods: {
    async regoinChange(val, type) {
      if (val && ["province", "town"].includes(type)) {
        this.optionsList[
          type == "province" ? "town" : "district"
        ] = await this.getRegoin(val);
      }
      if (val) {
        let peek = this.optionsList[type].find(i => val == i.id);
        switch (type) {
          case "province":
            this.form.province = peek.name;
            break;
          case "town":
            this.form.city = peek.name;
            break;
          case "district":
            this.form.county = peek.name;
            break;
        }
      }
    },
    async getRegoin(val) {
      const res = await req.get(
        window.apiageway +
          "/ucenterapi/internal/region/getRegionListByPid?regionPid=" +
          val
      );
      if (res.status) {
        return res.data.data;
      }
      return [];
    },
    setQualifyList(candidateList) {
      let mainQualifyList = [];
      if (candidateList && candidateList.length) {
        let qualifyList = this.orgPermissionList.map(item => {
          return {
            type: item.type,
            title: item.title,
            name: [],
            id: []
          };
        });
        candidateList.forEach(item => {
          let index = this.qualifytypes.indexOf(item.roleType);
          if (index != -1) {
            qualifyList[index].name.push(item.roleName);
            qualifyList[index].id.push(item.roleId);
          }
        });
        qualifyList.forEach(item => {
          if (item.name.length)
            mainQualifyList.push({
              type: item.type,
              title: item.title,
              name: item.name.join(","),
              id: item.id.join(","),
              authOrg: "",
              authOrgName: ""
            });
        });
      }
      return mainQualifyList;
    },
    setAuthorityCandidateList(newVal) {
      let djAuthorityCandidateList = [];
      if (newVal && newVal.length) {
        newVal.forEach(item => {
          let index = this.qualifytypes1.indexOf(item.type);
          if (index != -1) {
            let qualifyType = this.qualifytypes[index];
            let qualifyNames = item.name ? item.name.split(",") : null;
            if (qualifyNames && qualifyNames.length) {
              let qualifyIds = item.id.split(",");
              qualifyNames.forEach((obj, i) => {
                djAuthorityCandidateList.push({
                  roleType: qualifyType,
                  roleName: obj,
                  roleId: qualifyIds[i]
                });
              });
            }
          }
        });
      }
      return djAuthorityCandidateList;
    },
    openLoading() {
      this.loading = this.$loading({
        lock: true,
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
    },
    closeLoad() {
      this.loading && this.loading.close();
    },
    openDialog(data) {
      this.openLoading();
      if (this.businessLineList.length) {
        this.initData(data);
      } else {
        this.getAllDjTypeOrg(data);
      }
    },
    getAllDjTypeOrg(data) {
      uc.getBelongClassify({}).then(res => {
        this.businessLineList = res.data.map(item => {
          return {
            value: item.name,
            key: item.belongMarketClassify
          };
        });
        this.initData(data);
      });
    },
    initData(data) {
      this.authorityList = [];
      if (data) {
        this.form.id = data.id;

        this.isEdit = true;
        let that = this;
        req
          .get(window.apiageway + "/investment/authConf/detail?id=" + data.id)
          .then(response => {
            if (response.data.data) {
              for (let key in this.form) {
                this.form[key] = data[key];
              }
              this.mainQualifyList = this.setQualifyList(
                response.data.data.roleList
              );
              Object.keys(this.form).forEach(async key => {
                if (key == "provinceCode" && this.form[key]) {
                  this.optionsList.town = await this.getRegoin(this.form[key]);
                }
                if (key == "cityCode" && this.form[key]) {
                  this.optionsList.district = await this.getRegoin(
                    this.form[key]
                  );
                }
              });
            }
          });
      } else {
        for (let key in this.form) {
          this.form[key] = "";
        }
        this.mainQualifyList = [];
        this.isEdit = false;
      }
      this.closeLoad();
      this.dialogVisible = true;
    },
    changeBusinessLine(value, index) {
      this.form.belongMarketClassifyName = value;
    },
    onSubmit(formName) {
      var that = this;
      this.$refs[formName].validate(valid => {
        if (valid) {
          that.handleSubmit();
        }
      });
    },
    handleSubmit() {
      this.openLoading();
      let that = this;
      var params = {};
      for (let key in this.form) {
        params[key] = this.form[key];
        if (["provinceCode", "cityCode", "countyCode"].includes(key)) {
          params[key] = String(this.form[key]);
        }
      }
      let names = [];
      this.form.roleList.forEach(i => {
        names.push(i.roleName);
      });
      params.name = names.join(",");
      let url = `${window.apiageway}/investment/authConf/${
        this.isEdit ? "modify" : "create"
      }`;
      req.post(url, params).then(response => {
        that.closeLoad();
        if (response.data && response.data.code == "100000") {
          that.dialogVisible = false;
          that.$message.success(`${this.isEdit ? "编辑" : "新增"}招商配置成功`);
          that.$emit("load", that.loadParam);
        } else {
          that.$message.warning(
            response.data && response.data.message
              ? response.data.message
              : `${this.isEdit ? "编辑" : "新增"}招商配置失败`
          );
        }
      });
    },
    onCancel() {
      this.dialogVisible = false;
    }
  },
  async mounted() {
    this.optionsList.province = await this.getRegoin(1);
  }
};
</script>
<style scoped></style>
