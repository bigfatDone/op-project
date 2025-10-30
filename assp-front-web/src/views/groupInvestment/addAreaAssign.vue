<template>
  <div v-loading="loading" class="add">
    <el-container>
      <el-header class="header">
        <span class="title"
          >{{
            route.query.type == "add"
              ? "新增"
              : route.query.type == "edit"
              ? "编辑"
              : "查看"
          }}招商区域信息</span
        >
        <div style="float: right">
          <el-button
            v-if="route.query.type != 'view'"
            type="primary"
            size="mini"
            style="margin-right: 20px"
            icon="el-icon-success"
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
          v-form
          label-width="150px"
          :rules="rules"
          ref="ruleForm"
          :disabled="route.query.type == 'view'"
          :model="params"
        >
          <el-row style="display: flex;flex-wrap: wrap;">
            <el-col :span="10">
              <el-form-item label="招商年份" prop="year">
                <el-select
                  v-model="params.year"
                  placeholder="请选择"
                  clearable
                  filterable
                  :disabled="route.query.type != 'add'"
                >
                  <el-option
                    v-for="item in yearList"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="所属事业部" prop="belongMarketClassify">
                <el-select
                  v-model="params.belongMarketClassify"
                  placeholder="请选择"
                  clearable
                  filterable
                  :disabled="route.query.type != 'add'"
                  @change="changeBelongMarketClassify"
                >
                  <el-option
                    v-for="item in belongClassifyList"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="10" v-if="route.query.type != 'add'">
              <el-form-item label="招商区域名称" prop="name">
                <div>{{ params.name }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="招商渠道" prop="channel">
                <el-select
                  v-model="params.channel"
                  :disabled="route.query.type != 'add'"
                  clearable
                  placeholder="请选择"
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
            <el-col :span="10">
              <el-form-item label="招商类型" prop="type">
                <el-select v-model="params.type" clearable placeholder="请选择">
                  <el-option
                    v-for="item in investmentType"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="品牌-品类" prop="brandCategoryCode">
                <el-select
                  v-model="params.brandCategoryCode"
                  placeholder="请选择"
                  multiple
                  clearable
                  filterable
                  @change="changeBrandCategory"
                >
                  <el-option
                    v-for="item in brandCategoriesRef"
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
            <el-form-item label="所属城市" prop="countyCode">
              <el-row :gutter="2">
                <el-col :span="3">
                  <el-select
                    v-model="params.provinceCode"
                    placeholder="请选择"
                    @change="val => regoinChange(val, 'province')"
                    clearable
                    filterable
                    :disabled="route.query.type != 'add'"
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
                    v-model="params.cityCode"
                    placeholder="请选择"
                    @change="val => regoinChange(val, 'town')"
                    clearable
                    filterable
                    :disabled="route.query.type != 'add'"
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
                    v-model="params.countyCode"
                    placeholder="请选择"
                    @change="val => regoinChange(val, 'district')"
                    clearable
                    filterable
                    :disabled="route.query.type != 'add'"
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
              <el-form-item label="招商座机" prop="telephone">
                <el-input v-model="params.telephone" maxlength="50"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row style="display: flex;flex-wrap: wrap;">
            <el-col :span="10">
              <el-form-item label="网络招商专员姓名" prop="netStaffName">
                <op-user-selector
                  style="cursor: pointer;"
                  v-model="params.netStaffName"
                  :config="{
                    account: 'params.netStaffNo'
                  }"
                  checked-status-key="account"
                ></op-user-selector>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="网络招商专员工号" prop="netStaffNo">
                <span
                  style="display: block; white-space: pre-wrap; word-break: break-word;"
                  >{{ params.netStaffNo }}</span
                >
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="线下招商专员姓名" prop="offlineStaffName">
                <op-user-selector
                  style="cursor: pointer;"
                  v-model="params.offlineStaffName"
                  :config="{
                    account: 'params.offlineStaffNo'
                  }"
                  checked-status-key="account"
                ></op-user-selector>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="线下招商专员工号" prop="offlineStaffNo">
                <span
                  style="display: block; white-space: pre-wrap; word-break: break-word;"
                  >{{ params.offlineStaffNo }}</span
                >
              </el-form-item>
            </el-col>

            <el-col :span="10">
              <el-form-item label="运营专员姓名" prop="operationStaffName">
                <op-user-selector
                  style="cursor: pointer;"
                  v-model="params.operationStaffName"
                  single
                  :config="{
                    account: 'params.operationStaffNo'
                  }"
                  checked-status-key="account"
                ></op-user-selector>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="运营专员工号" prop="operationStaffNo">
                <span
                  style="display: block; white-space: pre-wrap; word-break: break-word;"
                  >{{ params.operationStaffNo }}</span
                >
              </el-form-item>
            </el-col>

            <el-col :span="10">
              <el-form-item label="招商主管姓名" prop="supervisorStaffName">
                <op-user-selector
                  style="cursor: pointer;"
                  v-model="params.supervisorStaffName"
                  single
                  :config="{
                    account: 'params.supervisorStaffNo'
                  }"
                  checked-status-key="account"
                ></op-user-selector>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="招商主管工号" prop="supervisorStaffNo">
                <span
                  style="display: block; white-space: pre-wrap; word-break: break-word;"
                  >{{ params.supervisorStaffNo }}</span
                >
              </el-form-item>
            </el-col>

            <el-col :span="10">
              <el-form-item label="招商经理姓名" prop="managerStaffName">
                <op-user-selector
                  style="cursor: pointer;"
                  v-model="params.managerStaffName"
                  single
                  :config="{
                    account: 'params.managerStaffNo'
                  }"
                  checked-status-key="account"
                ></op-user-selector>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="招商经理工号" prop="managerStaffNo">
                <span
                  style="display: block; white-space: pre-wrap; word-break: break-word;"
                  >{{ params.managerStaffNo }}</span
                >
              </el-form-item>
            </el-col>

            <el-col :span="10">
              <el-form-item label="当前招商情况" prop="status">
                <el-select
                  v-model="params.status"
                  clearable
                  placeholder="请选择"
                >
                  <el-option
                    v-for="item in currentInvestmentStatus"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="招商开始日期" prop="startDt">
                <el-date-picker
                  v-model="params.startDt"
                  type="date"
                  placeholder="选择日期"
                  format="yyyy-MM-dd"
                  value-format="yyyy-MM-dd HH:mm:ss"
                >
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="招商结束日期" prop="endDt">
                <el-date-picker
                  v-model="params.endDt"
                  type="date"
                  placeholder="选择日期"
                  format="yyyy-MM-dd"
                  value-format="yyyy-MM-dd HH:mm:ss"
                >
                </el-date-picker>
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
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import { SUBSIDY_TYPE_LIST } from "@/helper/constant";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { useClassify } from "@/views/groupInvestment/composables/useClassify";

import { defineComponent, ref, onMounted, watch, computed } from "vue-demi";
import { Message, MessageBox } from "element-ui";
import investment from "@/api/investment";
import uc from "@/api/uc";
import moment from "moment"; //日期格式化插件
import Permission from "@/mixins/permission.js";
import {
  investmentChannels,
  investmentType,
  currentInvestmentStatus,
  brandCategories
} from "./constract/dic";
export default defineComponent({
  name: "addAreaAssign",
  mixins: [Permission],
  components: {
    SearchArea,
    HtSelectDic,
    EipUserSelector
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const { belongClassifyList, hasInvestmentAdmin } = useClassify();
    const loading = ref(false);
    const ruleForm = ref(null);
    const params = ref({
      year: "",
      belongMarketClassify: "",
      belongMarketClassifyName: "",
      name: "",
      channel: "",
      type: "",
      brandCategoryName: [],
      brandCategoryCode: [],
      brand: [],
      category: [],
      province: "",
      provinceCode: "",
      city: "",
      cityCode: "",
      county: "",
      countyCode: "",
      telephone: "",
      netStaffNo: "",
      netStaffName: "",
      offlineStaffNo: "",
      offlineStaffName: "",
      operationStaffNo: "",
      operationStaffName: "",
      supervisorStaffNo: "",
      supervisorStaffName: "",
      managerStaffNo: "",
      managerStaffName: "",
      status: "",
      startDt: null,
      endDt: null
    });
    const optionsList = ref({
      province: [],
      town: [],
      district: [],
      category: []
    });
    const rules = ref({
      year: [{ required: true, message: "请选择招商年份", trigger: "change" }],
      belongMarketClassify: [
        { required: true, message: "请选择所属事业部", trigger: "change" }
      ],
      channel: [
        { required: true, message: "请选择招商渠道", trigger: "change" }
      ],
      type: [{ required: true, message: "请选择招商类型", trigger: "change" }],
      brandCategoryCode: [
        { required: true, message: "请选择品牌-品类", trigger: "change" }
      ],
      countyCode: [
        { required: true, message: "请选择所属城市", trigger: "change" }
      ],
      telephone: [
        { required: true, message: "请输入招商座机", trigger: "blur" }
      ],
      offlineStaffName: [
        {
          required: true,
          message: "请选择线下招商专员姓名",
          trigger: "blur"
        }
      ],
      operationStaffName: [
        {
          required: true,
          message: "请选择运营专员姓名",
          trigger: "blur"
        }
      ],
      supervisorStaffName: [
        {
          required: true,
          message: "请选择招商主管姓名",
          trigger: "blur"
        }
      ],
      managerStaffName: [
        {
          required: true,
          message: "请选择招商经理姓名",
          trigger: ["blur", "change"]
        }
      ],
      status: [
        { required: true, message: "请选择当前招商情况", trigger: "change" }
      ],
      startDt: [
        { required: true, message: "请选择招商开始日期", trigger: "change" }
      ]
    });

    let brandCategoriesRef = ref([...brandCategories]);
    watch(
      () => params.value.provinceCode,
      val => {
        if (!loading.value) {
          params.value.city = "";
          params.value.cityCode = "";
          params.value.county = "";
          params.value.countyCode = "";
          optionsList.value.town = [];
          optionsList.value.district = [];
        }
      }
    );
    watch(
      () => params.value.cityCode,
      val => {
        if (!loading.value) {
          params.value.county = "";
          params.value.countyCode = "";
          optionsList.value.district = [];
        }
      }
    );
    watch(
      () => belongClassifyList.value,
      val => {
        if (
          belongClassifyList.value.length == 1 &&
          !hasInvestmentAdmin() &&
          route.query.type == "add"
        ) {
          params.value.belongMarketClassify = belongClassifyList.value[0].value;
          changeBelongMarketClassify(params.value.belongMarketClassify);
        }
      }
    );
    watch(
      () => params.value.offlineStaffName,
      () => {
        ruleForm.value.validateField("offlineStaffName");
      }
    );
    watch(
      () => params.value.operationStaffName,
      () => {
        ruleForm.value.validateField("operationStaffName");
      }
    );
    watch(
      () => params.value.supervisorStaffName,
      () => {
        ruleForm.value.validateField("supervisorStaffName");
      }
    );
    watch(
      () => params.value.managerStaffName,
      () => {
        ruleForm.value.validateField("managerStaffName");
      }
    );
    const yearList = computed(() => {
      // 枚举值为"今年年份、明年年份"
      let list = [];
      for (let i = -1; i < 1; i++) {
        list.push({
          label: moment()
            .subtract(i, "year")
            .format("YYYY"),
          value: moment()
            .subtract(i, "year")
            .format("YYYY")
        });
      }
      return list;
    });
    function goBack() {
      router.back();
    }
    async function getDetails() {
      loading.value = true;
      const res = await investment.regionDetail({
        id: route.query.id
      });
      if (res.status) {
        params.value.id = "";
        Object.keys(params.value).forEach(key => {
          if (res.data[key]) params.value[key] = res.data[key];
          if (key == "provinceCode" && res.data[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "cityCode" && res.data[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "countyCode" && res.data[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "brandCategoryName" && res.data[key]) {
            params.value[key] = params.value[key].split(",");
          }
          if (key == "brandCategoryCode" && res.data[key]) {
            params.value[key] = params.value[key].split(",");
          }
          if (key == "brand" && res.data[key]) {
            params.value[key] = params.value[key].split(",");
          }
          if (key == "category" && res.data[key]) {
            params.value[key] = params.value[key].split(",");
          }
          if (key == "startDt" && res.data[key]) {
            params.value[key] = moment(params.value[key]).format(
              "YYYY-MM-DD HH:mm:ss"
            );
          }
          if (key == "endDt" && res.data[key]) {
            params.value[key] = moment(params.value[key]).format(
              "YYYY-MM-DD HH:mm:ss"
            );
          }
        });
        setTimeout(() => {
          loading.value = false;
        }, 500);
        Object.keys(params.value).forEach(async key => {
          if (key == "provinceCode" && params.value[key]) {
            optionsList.value.town = await getRegoin(params.value[key]);
          }
          if (key == "cityCode" && params.value[key]) {
            optionsList.value.district = await getRegoin(params.value[key]);
          }
        });
      }
    }
    function save() {
      ruleForm.value.validate(async valid => {
        if (valid) {
          const peek = investmentChannels.find(
            item => item.value == params.value.channel
          );
          let paramsData = {
            ...params.value,
            provinceCode: Number(params.value.provinceCode),
            cityCode: Number(params.value.cityCode),
            countyCode: Number(params.value.countyCode),
            name: `${peek.label}-${params.value.province}-${params.value.city}-${params.value.county}`
          };
          if (params.value.brandCategoryName) {
            paramsData.brandCategoryName = paramsData.brandCategoryName.join(
              ","
            );
            paramsData.brandCategoryCode = paramsData.brandCategoryCode.join(
              ","
            );
            paramsData.brand = paramsData.brand.join(",");
            paramsData.category = paramsData.category.join(",");
          }
          if (route.query.type == "add") {
            const res = await investment.regionCreate(paramsData);
            if (res.status) {
              Message.success("新增区域分配配置成功");
              goBack();
            }
          } else {
            const res = await investment.regionModify(paramsData);
            if (res.status) {
              Message.success("编辑区域分配配置成功");
              goBack();
            }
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
            params.value.province = peek.name;
            break;
          case "town":
            params.value.city = peek.name;
            break;
          case "district":
            params.value.county = peek.name;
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
    function changeBelongMarketClassify(val) {
      if (val) {
        const peek = belongClassifyList.value.find(item => item.value == val);
        params.value.belongMarketClassifyName = peek.label;
      } else {
        params.value.belongMarketClassifyName = "";
      }
    }
    function changeBrandCategory(val) {
      if (val && val.length) {
        let names = [],
          brands = [],
          categories = [];
        val.forEach(item => {
          const peek = brandCategoriesRef.value.find(i => i.value == item);
          names.push(peek.label);
          brands.push(peek.brandAndCategory[0].value);
          categories.push(peek.brandAndCategory[1].value);
        });
        params.value.brandCategoryName = names;
        params.value.brand = brands;
        params.value.category = categories;
      } else {
        params.value.brandCategoryName = [];
        params.value.brand = [];
        params.value.category = [];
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
      investmentType,
      currentInvestmentStatus,
      belongClassifyList,
      brandCategoriesRef,
      yearList,

      changeBelongMarketClassify,
      changeBrandCategory,
      regoinChange,
      goBack,
      save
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
