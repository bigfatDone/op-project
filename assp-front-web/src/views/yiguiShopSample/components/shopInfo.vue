<template>
  <div class="shop-info" v-loading="loading">
    <el-form
      :rules="rules"
      ref="form"
      :model="shopInfoData"
      label-width="150px"
    >
      <el-collapse v-model="activeName">
        <el-collapse-item
          v-if="!isMtds"
          title="商场基本信息"
          name="marketBaseInfo"
        >
          <div class="content-wrapper">
            <el-form-item label="商场简称" class="item">{{
              shopInfoData.orgSimpleName
            }}</el-form-item>
            <el-form-item label="商场名称" class="item">{{
              shopInfoData.orgName
            }}</el-form-item>
            <el-form-item label="组织编码" class="item">{{
              shopInfoData.orgNo
            }}</el-form-item>
            <el-form-item label="市场级别" class="item">{{
              shopInfoData.orgLevel
            }}</el-form-item>
            <el-form-item label="线别" class="item">{{
              shopInfoData.lineLevel
            }}</el-form-item>
            <el-form-item label="所属经销部" class="item">{{
              shopInfoData.belongSalesName
            }}</el-form-item>
            <el-form-item label="所属部门" class="item">{{
              shopInfoData.departmentName
            }}</el-form-item>
            <el-form-item label="片区" class="item">
              <span>{{ shopInfoData.lineLevelRange }}</span>
            </el-form-item>
            <el-form-item label="经销商类型" class="item">{{
              shopInfoData.ucBelongSalesType
            }}</el-form-item>
            <el-form-item label="经销商类型（衣柜）" class="item">
              <span>{{ shopInfoData.belongSalesType }}</span>
            </el-form-item>
            <el-form-item label="综合类型" class="item">
              <span>{{ shopInfoData.compositeType }}</span>
            </el-form-item>
            <el-form-item label="商场状态" class="item">{{
              shopInfoData.orgStatus
            }}</el-form-item>
            <el-form-item
              v-if="shopInfoData.orgStatus === '淘汰'"
              label="商场淘汰时间"
              class="item"
            >
              <span>
                {{ shopInfoData.orgCloseDt | dateformat("yyyy-MM-dd") }}
              </span>
            </el-form-item>
            <el-form-item label="加盟时间" class="item">{{
              shopInfoData.joinDt | dateformat("yyyy-MM-dd")
            }}</el-form-item>
            <el-form-item label="加盟类型" class="item">{{
              shopInfoData.joinType
            }}</el-form-item>
            <el-form-item label="K3编码" class="item">{{
              shopInfoData.k3Code
            }}</el-form-item>
            <el-form-item label="法人姓名" class="item">{{
              shopInfoData.legalName
            }}</el-form-item>
            <el-form-item label="法人手机号" class="item">{{
              shopInfoData.legalTel
            }}</el-form-item>
            <el-form-item label="法人身份证号" class="item">{{
              shopInfoData.legalIdCard
            }}</el-form-item>
            <el-form-item label="商场负责人" class="item">{{
              shopInfoData.orgMan
            }}</el-form-item>
            <el-form-item label="商场联系电话" class="item">{{
              shopInfoData.orgTel
            }}</el-form-item>
            <el-form-item label="商场管理员" class="item">{{
              shopInfoData.orgAdmin
            }}</el-form-item>
          </div>
        </el-collapse-item>
        <el-collapse-item title="店面基础信息" name="shopBaseInfo">
          <div class="content-wrapper">
            <el-form-item label="店面名称" class="item">{{
              shopInfoData.shopName
            }}</el-form-item>
            <el-form-item label="店面编码" class="item">{{
              shopInfoData.shopNo
            }}</el-form-item>
            <el-form-item label="店面自编号" class="item">{{
              shopInfoData.shopCode
            }}</el-form-item>
            <el-form-item label="店面地址" class="item">{{
              shopInfoData.shopLocation
            }}</el-form-item>
            <el-form-item label="店面状态" class="item">{{
              shopInfoData.shopStatus
            }}</el-form-item>
            <el-form-item
              label="渠道类型"
              class="item"
              prop="shopChannelTypeCode"
            >
              <ht-select
                clearable
                v-model="shopInfoData.shopChannelTypeCode"
                @change="
                  (data, selectObj) =>
                    handleSetDesc(selectObj, 'shopChannelTypeDesc')
                "
                :options="ROOT_ASSP_channels_type"
                :props="{ key: 'value', value: 'label' }"
                :permission="isMtds || disabled ? 'r' : 'b'"
              ></ht-select>
            </el-form-item>
            <el-form-item label="店面类型" class="item" prop="shopType">
              <ht-select
                clearable
                v-model="shopInfoData.shopType"
                @change="
                  (data, selectObj) => handleSetDesc(selectObj, 'shopTypeDesc')
                "
                :options="ROOT_ASSP_new_shop_type"
                :props="{ key: 'value', value: 'label' }"
                :permission="isMtds || disabled ? 'r' : 'b'"
              ></ht-select>
            </el-form-item>
            <el-form-item label="店面渠道" class="item" prop="shopChannelCode">
              <ht-select
                clearable
                v-model="shopInfoData.shopChannelCode"
                :options="ROOT_ASSP_shop_channel"
                @change="
                  (data, selectObj) =>
                    handleSetDesc(selectObj, 'shopChannelDesc')
                "
                :props="{ key: 'value', value: 'label' }"
                :permission="isMtds || disabled ? 'r' : 'b'"
              ></ht-select>
            </el-form-item>
            <el-form-item label="店面位置" class="item" prop="shopLocationCode">
              <ht-select
                clearable
                v-model="shopInfoData.shopLocationCode"
                @change="
                  (data, selectObj) =>
                    handleSetDesc(selectObj, 'shopLocationDesc')
                "
                :options="ROOT_ASSP_shop_location"
                :props="{ key: 'value', value: 'label' }"
                :permission="isMtds || disabled ? 'r' : 'b'"
              ></ht-select>
            </el-form-item>
            <el-form-item
              label="产品类别"
              class="item"
              prop="productCategoryCode"
            >
              <ht-select
                clearable
                v-model="shopInfoData.productCategoryCode"
                @change="
                  (data, selectObj) =>
                    handleSetDesc(selectObj, 'productCategoryDesc')
                "
                :options="ROOT_ASSP_production_classification"
                :props="{ key: 'value', value: 'label' }"
                :permission="isMtds || disabled ? 'r' : 'b'"
              ></ht-select>
            </el-form-item>
            <el-form-item
              label="客户性质"
              class="item"
              prop="customerNatureCode"
            >
              <ht-select
                clearable
                @change="
                  (data, selectObj) =>
                    handleSetDesc(selectObj, 'customerNatureDesc')
                "
                v-model="shopInfoData.customerNatureCode"
                :options="ROOT_ASSP_customer_properties"
                :props="{ key: 'value', value: 'label' }"
                :permission="isMtds || disabled ? 'r' : 'b'"
              ></ht-select>
            </el-form-item>

            <el-form-item label="卖场名称" class="item" prop="marketName">
              <el-input
                v-if="!isMtds && !disabled"
                v-model="shopInfoData.marketName"
                maxlength="20"
              ></el-input>
              <span v-else>
                {{ shopInfoData.marketName }}
              </span>
            </el-form-item>
            <el-form-item label="卖场类型" class="item" prop="marketType">
              <ht-select
                clearable
                v-model="shopInfoData.marketType"
                :options="ROOT_ASSP_market_type"
                :props="{ key: 'label', value: 'label' }"
                :permission="isMtds || disabled ? 'r' : 'b'"
              ></ht-select>
            </el-form-item>
            <el-form-item label="卖场布局" class="item" prop="shopLayoutCode">
              <ht-select
                clearable
                v-model="shopInfoData.shopLayoutCode"
                @change="
                  (data, selectObj) =>
                    handleSetDesc(selectObj, 'shopLayoutDesc')
                "
                :options="ROOT_ASSP_maket_arrangement"
                :props="{ key: 'value', value: 'label' }"
                :permission="isMtds || disabled ? 'r' : 'b'"
              ></ht-select>
            </el-form-item>
            <el-form-item label="店面位置类型" class="item" prop="positionType">
              <el-input
                v-if="!isMtds && !disabled"
                v-model="shopInfoData.positionType"
                maxlength="20"
              ></el-input>
              <span v-else>
                {{ shopInfoData.positionType }}
              </span>
            </el-form-item>
            <el-form-item label="店长" class="item" props="shopKeeper">
              <el-input
                v-if="isMtds && !disabled"
                v-model="shopInfoData.shopKeeper"
                maxlength="10"
              >
              </el-input>
              <span v-else>
                {{ shopInfoData.shopKeeper }}
              </span>
            </el-form-item>

            <el-form-item label="店长手机号码" class="item" prop="keeperTel">
              <el-input
                v-if="isMtds && !disabled"
                v-model="shopInfoData.keeperTel"
              ></el-input>
              <span v-else>
                {{ shopInfoData.keeperTel }}
              </span>
            </el-form-item>
          </div>
        </el-collapse-item>
        <el-collapse-item title="店面面积信息" name="shopArea">
          <div class="content-wrapper">
            <el-form-item label="店面楼层数" class="item" prop="floorNum">
              <el-input
                v-if="!isMtds && !disabled"
                v-model="shopInfoData.floorNum"
              ></el-input>
              <span v-else>
                {{ shopInfoData.floorNum }}
              </span>
            </el-form-item>
            <el-form-item label="总面积m²" class="item">{{
              totalArea
            }}</el-form-item>
            <el-form-item label="一楼面积m²" class="item" prop="oneArea">
              <template>
                <el-input
                  v-model="shopInfoData.oneArea"
                  v-if="!isMtds && !disabled"
                ></el-input>
                <span v-else>
                  {{ shopInfoData.oneArea }}
                </span>
              </template>
            </el-form-item>
            <el-form-item label="二楼面积m²" class="item" prop="twoArea">
              <el-input
                v-if="!isMtds && !disabled"
                v-model="shopInfoData.twoArea"
              ></el-input>
              <span v-else>
                {{ shopInfoData.twoArea }}
              </span>
            </el-form-item>
            <el-form-item label="三楼及以上面积m²" class="item" prop="moreArea">
              <el-input
                v-if="!isMtds && !disabled"
                v-model="shopInfoData.moreArea"
              ></el-input>
              <span v-else>
                {{ shopInfoData.moreArea }}
              </span>
            </el-form-item>
            <el-form-item label="衣柜总面积m²" class="item" prop="wardrobeArea">
              <el-input
                v-if="!isMtds && !disabled"
                v-model="shopInfoData.wardrobeArea"
              ></el-input>
              <span v-else>
                {{ shopInfoData.wardrobeArea }}
              </span>
            </el-form-item>

            <el-form-item
              label="橱柜营业面积m²"
              class="item"
              prop="cupboardArea"
            >
              <el-input
                v-if="!isMtds && !disabled"
                v-model="shopInfoData.cupboardArea"
              ></el-input>
              <span v-else>
                {{ shopInfoData.cupboardArea }}
              </span>
            </el-form-item>
            <el-form-item label="木门营业面积m²" class="item" prop="doorsArea">
              <el-input
                v-if="!isMtds && !disabled"
                v-model="shopInfoData.doorsArea"
              ></el-input>
              <span v-else>
                {{ shopInfoData.doorsArea }}
              </span>
            </el-form-item>
            <el-form-item
              label="家配专区面积m²"
              class="item"
              prop="homeAccessoryArea"
            >
              <el-input
                v-if="!isMtds && !disabled"
                v-model="shopInfoData.homeAccessoryArea"
              ></el-input>
              <span v-else>
                {{ shopInfoData.homeAccessoryArea }}
              </span>
            </el-form-item>
          </div>
        </el-collapse-item>
        <el-collapse-item title="其他" name="other" v-if="!isMtds">
          <el-form-item label="备注">
            <el-input
              v-model="shopInfoData.remarks"
              type="textarea"
              :row="6"
              :readonly="disabled"
            ></el-input>
          </el-form-item>
        </el-collapse-item>
        <el-collapse-item
          title="店面整改期限"
          name="shopRebuildLine"
          v-if="!isMtds"
        >
          <changeDeadlineSection
            class="shop-rebuild"
            v-model="shopInfoData.rectificationPeriodList"
            :disabled="disabled"
            :shopId="shopId"
          ></changeDeadlineSection>
        </el-collapse-item>
      </el-collapse>
    </el-form>
    <div v-if="!disabled" class="btn-area">
      <el-button @click="handleBack">取消</el-button>
      <el-button type="primary" @click="shopInfoSave">保存</el-button>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, computed } from "vue-demi";
import { Message } from "element-ui";
import changeDeadlineSection from "./changeDeadlineSection.vue";
import yiguiShopSample from "@/api/yiguiShopSample.js";
import shopInfoRules from "../rules/shopInfo";
import { pick, omit } from "lodash";

import { HookFunction } from "@oppein/oppein-component";
import useArea from "@/views/yiguiShopSample/hooks/useArea";
import useShopInfo from "@/views/yiguiShopSample/hooks/useShopInfo";
const { useDictData } = HookFunction;

export default defineComponent({
  components: {
    changeDeadlineSection
  },
  name: "shop-info",
  props: {
    isMtds: {
      type: Boolean,
      default: false
    },
    shopId: {
      type: String,
      default: ""
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const {
      ROOT_ASSP_market_type,
      ROOT_ASSP_new_shop_type,
      ROOT_ASSP_shop_channel,
      ROOT_ASSP_shop_location,
      ROOT_ASSP_production_classification,
      ROOT_ASSP_maket_arrangement,
      ROOT_ASSP_customer_properties,
      ROOT_ASSP_channels_type,
      getDictData
    } = useDictData([
      "ROOT_ASSP_market_type",
      "ROOT_ASSP_new_shop_type",
      "ROOT_ASSP_shop_channel",
      "ROOT_ASSP_shop_location",
      "ROOT_ASSP_production_classification",
      "ROOT_ASSP_customer_properties",
      "ROOT_ASSP_channels_type",
      "ROOT_ASSP_maket_arrangement"
    ]);

    const form = ref(null);
    const rules = computed(() => {
      if (props.disabled) {
        return {};
      }
      if (props.isMtds) {
        return pick(shopInfoRules, ["keeperTel"]);
      } else if (shopInfoData.value.marketType === "其他卖场") {
        return omit(shopInfoRules, ["marketName"]);
      } else {
        return shopInfoRules;
      }
    });

    const activeName = ref([
      "marketBaseInfo",
      "shopBaseInfo",
      "shopArea",
      "shopRebuildLine",
      "other"
    ]);

    // 店面信息
    const { shopInfoData, getShopInfoDetail, loading } = useShopInfo(
      props.shopId
    );

    const { totalArea } = useArea(shopInfoData);
    const shopInfoSave = () => {
      form.value.validate(valid => {
        if (valid) {
          yiguiShopSample.shopInfoSave(shopInfoData.value).then(res => {
            if (res.status === 200 && res.data.status) {
              Message.success(res.data.message);
              handleBack();
            }
          });
        }
      });
    };
    const handleBack = () => {
      emit("close");
    };
    // 将字典描述也存在shopInfoData
    const handleSetDesc = (obj, key) => {
      shopInfoData.value[key] = obj.label;
    };

    getDictData();
    getShopInfoDetail();
    return {
      ROOT_ASSP_market_type,
      ROOT_ASSP_channels_type,
      ROOT_ASSP_new_shop_type,
      ROOT_ASSP_shop_channel,
      ROOT_ASSP_shop_location,
      ROOT_ASSP_production_classification,
      ROOT_ASSP_customer_properties,
      ROOT_ASSP_maket_arrangement,

      loading,
      form,
      activeName,
      rules,

      totalArea,
      shopInfoData,
      getShopInfoDetail,
      shopInfoSave,
      handleBack,
      handleSetDesc
    };
  }
});
</script>
<style lang="scss" scoped>
@import "@/assets/css/el-form.scss";
.shop-info {
  .content-wrapper {
    display: flex;
    flex-wrap: wrap;
    .item {
      width: 32%;
    }
  }
  .shop-rebuild {
    padding: 1em;
  }
  .btn-area {
    text-align: center;
    margin: 1em 0;
  }
}
</style>
