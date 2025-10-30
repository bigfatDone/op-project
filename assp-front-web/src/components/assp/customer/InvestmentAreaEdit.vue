<template>
  <div v-loading="fullscreenLoading">
    <el-container>
      <el-header
        style="padding: 10px 0px;background-color: #F2F2F2;"
        height="50px"
      >
        <span
          style="font-family: 'Arial';  font-weight: 400; font-style: normal; font-size: 16px;"
        >
          招商区域信息</span
        >
        <div style="float: right">
          <el-button
            type="primary"
            size="mini"
            style="margin-right: 20px"
            icon="el-icon-success"
            @click="save"
          >
            保存
          </el-button>
          <el-button
            size="mini"
            icon="el-icon-back"
            @click="$router.push('/investmentAreaList')"
          >
            返回
          </el-button>
        </div>
      </el-header>
      <el-main>
        <el-form
          label-position="right"
          label-width="120px"
          :rules="rules"
          ref="ruleForm"
          :model="data"
          v-form
        >
          <el-row>
            <el-col :span="8">
              <el-form-item label="所属事业部" prop="category">
                <ht-select
                  v-model="data.category"
                  :options="marketClassify"
                  :props="{ key: 'key', value: 'name' }"
                  placeholder="请选所属事业部"
                  :filterable="true"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="10">
            <el-col :span="5">
              <el-form-item label="招商区域" prop="provinceCode">
                <ht-select
                  v-model="data.provinceCode"
                  :options="provinceList"
                  placeholder="请选择省"
                  :props="{ key: 'code', value: 'name' }"
                  @change="setValue($event, provinceList, 'province')"
                ></ht-select>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item prop="cityCode" label-width="10px">
                <ht-select
                  v-model="data.cityCode"
                  :options="cityList"
                  placeholder="请选择地级市"
                  :props="{ key: 'code', value: 'name' }"
                  @change="setValue($event, cityList, 'city')"
                ></ht-select>
              </el-form-item>
            </el-col>
            <!--<el-col :span="5">
							<el-form-item label-width="10px">
								<ht-select v-model="data.countyLevelCode" :options="countyLevelList" placeholder="请选择县"
								           :props="{ key: 'code', value: 'name' }"
								           @change="setValue($event,countyLevelList,'countyLevel')"></ht-select>
							</el-form-item>
						</el-col>-->
          </el-row>
          <!--<el-row>
						<el-col :span="8">
							<el-form-item>
								<ht-select v-model="data.countryLevelCode" :options="countryLevelList"
								           placeholder="请选择乡"
								           :props="{ key: 'code', value: 'name' }"
								           @change="setValue($event,countryLevelList,'countryLevel')"></ht-select>
							</el-form-item>
						</el-col>
					</el-row>-->
          <el-row>
            <el-col :span="8">
              <el-form-item label="姓名" prop="investmentCommissioner">
                <EipUserSelector
                  :single="true"
                  @onConfirm="onConfirm"
                  v-model="data.investmentCommissioner"
                  :config="{
                    id: 'data.investmentCommissionerId',
                    fullname: 'data.investmentCommissioner',
                    mobile: 'data.investmentCommissionerMobile'
                  }"
                ></EipUserSelector>
                <el-input
                  v-model="data.investmentCommissioner"
                  v-show="false"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item
                label="联系电话"
                prop="investmentCommissionerMobile"
              >
                <ht-input
                  v-model="data.investmentCommissionerMobile"
                ></ht-input>
              </el-form-item>
            </el-col>
          </el-row>
          <!--<el-form-item label="招商区域编码">
						<span>{{data.investmentCode?data.investmentCode:'未生成'}}</span>

					</el-form-item>-->
        </el-form>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import CurrentUser from "@/currentUser.js";
import req from "@/request.js";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
export default {
  name: "InvestmentAreaEdit",
  components: { EipUserSelector },
  data() {
    let checkPhone = (rule, value, callback) => {
      let reg = /^1[345789]\d{9}$/;
      if (!reg.test(value)) {
        callback(new Error("请输入11位手机号"));
      } else {
        callback();
      }
    };
    return {
      data: {
        provinceCode: "",
        province: "",
        cityCode: "",
        city: "",
        countyLevelCode: "",
        countyLevel: "",
        countryLevelCode: "",
        investmentCommissionerMobile: "",
        investmentCommissioner: "",
        investmentCommissionerId: "",
        countryLevel: ""
      },
      categoryList: [],
      fullscreenLoading: false,
      provinceList: [],
      cityList: [],
      countyLevelList: [],
      countryLevelList: [],
      marketClassify: [],
      rules: {
        category: [
          { required: true, message: "请选择所属事业部", trigger: "change" }
        ],
        provinceCode: [
          { required: true, message: "省级必填", trigger: "change" }
        ],
        cityCode: [{ required: true, message: "地级必填", trigger: "change" }],
        investmentCommissioner: [
          { required: true, message: "请输入姓名", trigger: ["blur", "change"] }
        ],
        investmentCommissionerMobile: [
          { required: true, message: "请输入联系电话", trigger: "blur" }
        ]
      }
    };
  },
  watch: {
    "data.provinceCode": async function(newVal, oldVal) {
      if (newVal != oldVal) {
        this.cityList = await this.selectChange(newVal);
        this.isClean(this.cityList, "city", "cityCode");
      }
    },
    "data.cityCode": async function(newVal, oldVal) {
      if (newVal != oldVal) {
        this.countyLevelList = await this.selectChange(newVal);
        this.isClean(this.countyLevelList, "countyLevel", "countyLevelCode");
      }
    },
    "data.countyLevelCode": async function(newVal, oldVal) {
      if (newVal != oldVal) {
        this.countryLevelList = await this.selectChange(newVal);
        this.isClean(this.countryLevelList, "countryLevel", "countryLevelCode");
      }
    }
  },
  created() {
    this.init();
    this.getJson(this.$route.params.id);
  },
  methods: {
    onConfirm(obj, name) {},
    isClean(list, value, key) {
      let obj = list.find(item => item.code == this.data[key]);
      if (!obj) {
        this.data[key] = "";
        this.data[value] = "";
      }
    },
    setValue(value, list, key) {
      let obj = list.find(item => item.code == value);
      if (obj) {
        this.data[key] = obj.name;
      } else {
        this.data[key] = "";
      }
    },

    selectChange(id) {
      if (!id) {
        return [];
      }
      return new Promise((resolve, reject) => {
        this.$http
          .get(
            `${
              window.context.ucenterapi
            }/internal/region/getRegionListByPid?regionPid=${id}`
          )
          .then(resp => {
            resolve(resp.data.data);
          });
      });
    },
    init() {
      const user = sessionStorage.getItem("currentUser");
      const iUser = JSON.parse(user);
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        let categoryList = res["categoryKey"];
        let obj = CurrentUser.getCategoryList(categoryList,true)
        this.marketClassify = obj.categoryList
      });
      this.$store.dispatch("ucenterDic/actionLoadProvince").then(res => {
        this.provinceList = res;
      });
    },
    save() {
      let this_ = this;
      this.fullscreenLoading = true;
      this.$refs.ruleForm.validate(valid => {
        if (valid) {
          let url = `${
            window.context.portal
          }/assp-investment/opBusinessContact/v1/save`;
          req
            .post(url, this.data)
            .then(res => {
              if (res.data.state) {
                this.$notify({
                  offset: 100,
                  title: "成功",
                  dangerouslyUseHTMLString: true,
                  type: "success",
                  message: res.data.message,
                  onClose: function() {
                    this_.$router.push("/investmentAreaList");
                  }
                });
              }
            })
            .finally(() => {
              this.fullscreenLoading = false;
            });
        } else {
          this.fullscreenLoading = false;
          return false;
        }
      });
    },
    getJson(id) {
      if (id) {
        let url =
          `${
            window.context.portal
          }/assp-investment/opBusinessContact/v1/getJson?id=` + id;
        req.get(url).then(res => {
          this.data = res.data;
        });
      }
    }
  }
};
</script>

<style scoped></style>
