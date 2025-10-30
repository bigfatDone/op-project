<template>
  <div v-loading="loading" class="add">
    <el-container>
      <el-header class="header">
        <span class="title"> 登记客户信息</span>
        <div style="float: right">
          <el-button
            type="primary"
            size="mini"
            style="margin-right: 20px"
            icon="el-icon-success"
            v-if="route.query.type == 'add'"
            @click="save"
          >
            保存
          </el-button>
          <el-button size="mini" icon="el-icon-back" @click="goBack()">
            返回
          </el-button>
        </div>
      </el-header>
      <el-main>
        <el-form
          label-position="right"
          label-width="150px"
          :rules="rules"
          ref="ruleForm"
          :disabled="route.query.type != 'add'"
          :model="params"
        >
          <el-row>
            <el-col :span="10">
              <el-form-item label="客户姓名" prop="customerName">
                <el-input
                  v-model="params.customerName"
                  maxLength="50"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="客户手机号码" prop="customerMobile">
                <el-input v-model="params.customerMobile"></el-input>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row>
            <el-form-item label="欲投资城市" prop="intendedCountyCode">
              <el-row :gutter="2">
                <el-col :span="3">
                  <el-select
                    v-model="params.intendedProvinceCode"
                    placeholder="请选择"
                    @change="val => regoinChange(val, 'province')"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.province"
                      :key="item.id"
                      :label="item.name"
                      :value="item.code"
                    >
                    </el-option>
                  </el-select>
                </el-col>
                <el-col :span="3">
                  <el-select
                    v-model="params.intendedCityCode"
                    placeholder="请选择"
                    @change="val => regoinChange(val, 'town')"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.town"
                      :key="item.id"
                      :label="item.name"
                      :value="item.code"
                    >
                    </el-option>
                  </el-select>
                </el-col>
                <el-col :span="3">
                  <el-select
                    v-model="params.intendedCountyCode"
                    placeholder="请选择"
                    @change="val => regoinChange(val, 'district')"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.district"
                      :key="item.id"
                      :label="item.name"
                      :value="item.code"
                    >
                    </el-option>
                  </el-select>
                </el-col>
              </el-row>
            </el-form-item>
          </el-row>
          <el-row>
            <el-col :span="10">
              <el-form-item
                label="预投资品牌-品类"
                prop="intendedBrandCategoryCodes"
              >
                <el-select
                  v-model="params.intendedBrandCategoryCodes"
                  placeholder="请选择"
                  @change="changeBrandCategory"
                  clearable
                >
                  <el-option
                    v-for="item in brandCategories"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="招商渠道" prop="channel">
                <el-select
                  v-model="params.channel"
                  placeholder="请选择"
                  disabled
                >
                  <el-option
                    v-for="item in investmentChannels"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="10">
              <el-form-item label="备注说明">
                <el-input
                  v-model="params.remark"
                  type="textarea"
                  :rows="3"
                  maxLength="1000"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="10">
              <el-form-item label="来源渠道">
                <el-select
                  v-model="params.sourceChannel"
                  placeholder="请选择"
                  disabled
                >
                  <el-option
                    v-for="item in sourceChannels"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-main>
    </el-container>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea.vue";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import { SUBSIDY_TYPE_LIST } from "@/helper/constant";
import { useRouter, useRoute } from "@/hooks/useVueApi";

import { defineComponent, ref, onMounted, watch } from "vue-demi";
import investment from "@/api/investment";
import uc from "@/api/uc";
import moment from "moment"; //日期格式化插件
import { Message, MessageBox } from "element-ui";
import Permission from "@/mixins/permission.js";
import {
  investmentChannels,
  sourceChannels,
  brandCategories
} from "./constract/dic";
export default defineComponent({
  name: "addRegisterCustomer",
  mixins: [Permission],
  components: {
    SearchArea,
    HtSelectDic
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const loading = ref(false);
    const ruleForm = ref(null);
    const params = ref({
      customerName: "",
      customerMobile: "",
      intendedBrandCategoryCodes: "",
      intendedBrandCategoryNames: "",
      intendedProvince: "",
      intendedProvinceCode: "",
      intendedCity: "",
      intendedCityCode: "",
      intendedCounty: "",
      intendedCountyCode: "",
      channel: "",
      remark: "",
      sourceChannel: "MANUAL"
    });
    const optionsList = ref({
      province: [],
      town: [],
      district: [],
      category: []
    });
    const rules = ref({
      customerName: [
        { required: true, message: "请输入客户姓名", trigger: "blur" }
      ],
      customerMobile: [
        { required: true, message: "请输入客户手机号码", trigger: "blur" },
        {
          type: "number",
          validator: (rule, value, callback) => {
            let reg = /^1[345789]\d{9}$/;
            if (!reg.test(value)) {
              callback(new Error("请输入11位手机号"));
            } else {
              callback();
            }
          },
          message: "请输入11位有效手机号号码",
          trigger: ["blur", "change"]
        }
      ],
      intendedCountyCode: [
        { required: true, message: "请选择欲投资城市", trigger: "change" }
      ],
      intendedBrandCategoryCodes: [
        {
          required: true,
          message: "请选择欲投资品牌-品类",
          trigger: "change"
        }
      ],
      remark: [{ required: true, message: "请输入备注说明", trigger: "blur" }]
    });
    watch(
      () => params.value.intendedProvinceCode,
      val => {
        if (!loading.value) {
          params.value.intendedCity = "";
          params.value.intendedCityCode = "";
          params.value.intendedCounty = "";
          params.value.intendedCountyCode = "";
          optionsList.value.town = [];
          optionsList.value.district = [];
        }
      }
    );
    watch(
      () => params.value.intendedCityCode,
      val => {
        if (!loading.value) {
          params.value.intendedCounty = "";
          params.value.intendedCountyCode = "";
          optionsList.value.district = [];
        }
      }
    );
    watch(
      () => params.value.intendedBrandCategoryCodes,
      val => {
        if (!loading.value) {
          if (val) {
            [
              "欧派整装大家居(仅限装修公司)",
              "欧铂丽整装大家居(仅限装修公司)",
              "铂尼思大家居"
            ].includes(val)
              ? (params.value.channel = investmentChannels[1].value)
              : (params.value.channel = investmentChannels[0].value);
          } else {
            params.value.channel = "";
          }
        }
      }
    );

    function goBack() {
      router.back();
    }
    async function getDetails() {
      loading.value = true;
      const res = await investment.registerCustomerDetail({
        id: route.query.id
      });
      if (res.status) {
        params.value.id = "";
        Object.keys(params.value).forEach(key => {
          params.value[key] = res.data[key];
          if (key == "intendedProvinceCode") {
            params.value[key] = String(params.value[key]);
          }
          if (key == "intendedCityCode") {
            params.value[key] = String(params.value[key]);
          }
          if (key == "intendedCountyCode") {
            params.value[key] = String(params.value[key]);
          }
          if (key == "intendedBrandCategoryCodes") {
            params.value[key] = res.data["intendedBrandCategoryCode"];
          }
          if (key == "intendedBrandCategoryNames") {
            params.value[key] = res.data["intendedBrandCategoryName"];
          }
        });
        setTimeout(() => {
          loading.value = false;
        }, 500);
        Object.keys(params.value).forEach(async key => {
          if (key == "intendedProvinceCode") {
            optionsList.value.town = await getRegoin(params.value[key]);
          }
          if (key == "intendedCityCode") {
            optionsList.value.district = await getRegoin(params.value[key]);
          }
        });
      }
    }
    function save() {
      ruleForm.value.validate(async valid => {
        if (valid) {
          let paramsData = {
            ...params.value,
            intendedProvinceCode: Number(params.value.intendedProvinceCode),
            intendedCityCode: Number(params.value.intendedCityCode),
            intendedCountyCode: Number(params.value.intendedCountyCode),
            intendedBrandCategoryCodes: [
              params.value.intendedBrandCategoryCodes
            ],
            intendedBrandCategoryNames: [
              params.value.intendedBrandCategoryNames
            ]
          };
          const res = await investment.registerCustomerCreate(paramsData);
          if (res.status) {
            Message.success("新增登记客户成功");
            goBack();
          }
        }
      });
    }
    async function regoinChange(val, type) {
      if (val && ["province", "town"].includes(type)) {
        optionsList.value[
          type == "province" ? "town" : "district"
        ] = await getRegoin(val);
      }
      if (val) {
        let peek = optionsList.value[type].find(i => val == i.id);
        switch (type) {
          case "province":
            params.value.intendedProvince = peek.name;
            break;
          case "town":
            params.value.intendedCity = peek.name;
            break;
          case "district":
            params.value.intendedCounty = peek.name;
            break;
        }
      }
    }
    async function getRegoin(val) {
      const res = await uc.getRegionListByPid({ regionPid: val });
      if (res.status) {
        return res.data;
      }
      return [];
    }
    function changeBrandCategory(val) {
      if (val) {
        const peek = brandCategories.find(i => i.value == val);
        params.value.intendedBrandCategoryNames = peek.label;
      } else {
        params.value.intendedBrandCategoryNames = "";
      }
    }
    onMounted(async () => {
      optionsList.value.province = await getRegoin(1);
      if (route.query.id) await getDetails();
    });
    return {
      ruleForm,
      params,
      loading,
      optionsList,
      rules,
      route,
      investmentChannels,
      sourceChannels,
      brandCategories,

      save,
      regoinChange,
      changeBrandCategory,
      goBack
    };
  }
});
</script>
<style lang="scss" scoped>
.add {
  .header {
    height: 60px;
    line-height: 60px;
    background-color: #f1f1f1;
    border-radius: 10px;
    .title {
      font-size: 15px;
      font-weight: bold;
    }
  }
}
</style>
