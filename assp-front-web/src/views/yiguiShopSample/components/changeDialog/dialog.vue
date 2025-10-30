<template>
  <el-dialog
    class="change-dialog"
    :append-to-body="true"
    :visible.sync="dialogEditChange"
    width="80%"
    :show-close="false"
    :destroy-on-close="true"
    :title="dialogText"
    v-loading="loading"
    element-loading-background="rgba(0, 0, 0, 0.4)"
  >
    <el-form
      :rules="changeInfoRules"
      ref="changeInfoForm"
      :model="changeInfo"
      label-width="140px"
    >
      <div class="content-wrapper">
        <el-form-item prop="changeType" label="整改类型" class="item">
          <span v-if="disabled || isMtds">
            {{ changeInfo.oneArea }}
          </span>
          <el-select
            v-else-if="!isMtds"
            v-model="changeInfo.changeType"
            @change="handleChangeType"
            placeholder="请选择"
          >
            <el-option
              v-for="(item, index) in ROOT_ASSP_reform_type"
              :key="index"
              :label="item.label"
              :value="item.label"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item prop="changeMode" label="整改模式" class="item">
          <span v-if="disabled || isMtds">
            {{ changeInfo.changeMode }}
          </span>
          <el-select
            v-else-if="!isMtds"
            v-model="changeInfo.changeMode"
            placeholder="请选择"
          >
            <el-option
              v-for="(model, index) in changeModel"
              :key="index"
              :label="model.name"
              :value="model.name"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          v-if="!isMtds"
          prop="changeDate"
          label="整改年月"
          class="item"
        >
          <el-date-picker
            v-model="changeInfo.changeDate"
            type="month"
            value-format="yyyy-MM-dd"
            placeholder="选择月"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item prop="floorNum" label="店面楼层数" class="item">
          <span v-if="disabled || isMtds">
            {{ changeInfo.floorNum }}
          </span>
          <el-input
            v-else-if="!isMtds"
            v-model="changeInfo.floorNum"
          ></el-input>
        </el-form-item>
        <el-form-item label="总面积m²" class="item">
          <span>{{ totalArea }}</span>
        </el-form-item>
        <el-form-item prop="oneArea" label="一楼面积m²" class="item">
          <span v-if="disabled || isMtds">
            {{ changeInfo.oneArea }}
          </span>
          <el-input v-else-if="!isMtds" v-model="changeInfo.oneArea"></el-input>
        </el-form-item>
        <el-form-item prop="twoArea" label="二楼面积m²" class="item">
          <span v-if="disabled || isMtds">
            {{ changeInfo.twoArea }}
          </span>
          <el-input v-else-if="!isMtds" v-model="changeInfo.twoArea"></el-input>
        </el-form-item>
        <el-form-item prop="moreArea" label="三楼及以上面积m²" class="item">
          <span v-if="disabled || isMtds">
            {{ changeInfo.moreArea }}
          </span>
          <el-input
            v-else-if="!isMtds"
            v-model="changeInfo.moreArea"
          ></el-input>
        </el-form-item>
        <el-form-item prop="wardrobeArea" label="衣柜总面积m²" class="item">
          <span v-if="disabled || isMtds">
            {{ changeInfo.wardrobeArea }}
          </span>
          <el-input
            v-else-if="!isMtds"
            v-model="changeInfo.wardrobeArea"
          ></el-input>
        </el-form-item>

        <el-form-item prop="cupboardArea" label="橱柜营业面积m²" class="item">
          <span v-if="disabled || isMtds">
            {{ changeInfo.cupboardArea }}
          </span>
          <el-input
            v-else-if="!isMtds"
            v-model="changeInfo.cupboardArea"
          ></el-input>
        </el-form-item>
        <el-form-item prop="doorsArea" label="木门营业面积m²" class="item">
          <span v-if="disabled || isMtds">
            {{ changeInfo.doorsArea }}
          </span>
          <el-input
            v-else-if="!isMtds"
            v-model="changeInfo.doorsArea"
          ></el-input>
        </el-form-item>
        <el-form-item
          prop="homeAccessoryArea"
          label="家配专区面积m²"
          class="item"
        >
          <span v-if="disabled || isMtds">
            {{ changeInfo.homeAccessoryArea }}
          </span>
          <el-input
            v-else-if="!isMtds"
            v-model="changeInfo.homeAccessoryArea"
          ></el-input>
        </el-form-item>
        <el-form-item prop="partArea" label="局部扩店面积m²" class="item">
          <span
            v-if="
              changeInfo.changeType == '新开店面' ||
                changeInfo.changeType == '全新装修'
            "
          >
            {{ changeInfo.partArea }}
          </span>
          <el-input v-else v-model="changeInfo.partArea"></el-input>
        </el-form-item>
        <el-form-item
          prop="rectificationPeriodId"
          label="目标整改期限"
          class="item"
        >
          <ChangeDeadlineDialog
            :shopId="shopId"
            :val.sync="changeInfo.rectificationPeriodId"
            :desc.sync="changeInfo.rectificationPeriodDesc"
          ></ChangeDeadlineDialog>
        </el-form-item>
      </div>

      <div class="footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" @click="shopChangSave()">保存</el-button>
      </div>
    </el-form>
  </el-dialog>
</template>
<script>
import { defineComponent, ref, computed } from "vue-demi";
import yiguiShopSample from "@/api/yiguiShopSample.js";

import changeRecordsRules from "@/views/yiguiShopSample/rules/changeRecords";
import ChangeDeadlineDialog from "@/views/yiguiShopSample/components/changeDeadlineDialog";

import useArea from "@/views/yiguiShopSample/hooks/useArea";
import useShopInfo from "@/views/yiguiShopSample/hooks/useShopInfo";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

import { Message } from "element-ui";

import { omit } from "lodash";

export default defineComponent({
  name: "change-dialog",
  components: {
    ChangeDeadlineDialog
  },
  props: {
    disabled: Boolean,
    isMtds: Boolean,
    shopId: String,
    type: String,
    defaultData: Object
  },
  setup(props, { emit }) {
    const { ROOT_ASSP_reform_type, getDictData } = useDictData([
      "ROOT_ASSP_reform_type"
    ]);
    const changeModel = ref([]);
    changeModel.value = JSON.parse(sessionStorage.getItem("bpmDic"))["YG-ZGMS"];

    const dialogEditChange = ref(true);
    const dialogText = computed(() => {
      return props.type == "add" ? "新增整改" : "编辑整改";
    });
    const loading = ref(false);
    const changeInfoForm = ref(null);

    const changeInfo = ref({
      changeMode: "",
      changeYear: "",
      doorsArea: 0,
      cupboardArea: 0,
      floorNum: 0,
      homeAccessoryArea: 0,
      moreArea: 0,
      partArea: 0,
      oneArea: 0,
      totalArea: 0,
      twoArea: 0,
      wardrobeArea: 0,
      changeType: "",
      rectificationPeriodId: "",
      rectificationPeriodDesc: ""
    });

    // 整改记录表单规则，根据changeType进行切换
    const changeInfoRules = computed(() => {
      if (
        changeInfo.value.changeType !== "新开店面" &&
        changeInfo.value.changeType !== "全新装修"
      ) {
        return changeRecordsRules;
      } else {
        return omit(changeRecordsRules, ["partArea"]);
      }
    });
    const { totalArea } = useArea(changeInfo);
    const { shopInfoData } = useShopInfo(props.shopId);

    // 新增/修改整改记录
    const shopChangSave = () => {
      changeInfoForm.value.validate(valid => {
        if (valid) {
          loading.value = true;
          changeInfo.value.shopId = props.shopId;
          changeInfo.value.totalArea = totalArea.value;
          yiguiShopSample
            .shopChangSave(changeInfo.value)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                Message.success(res.data.message);
                emit("returnValue", changeInfo.value);
                closeDialog();
              }
            })
            .finally(() => {
              loading.value = false;
            });
        }
      });
    };

    const closeDialog = () => {
      dialogEditChange.value = false;
      emit("close");
    };

    // 处理切换整改类型逻辑
    const handleChangeType = val => {
      // 切换整改类型的时候，当值是新开店面或者全新装修时，新增整改要获取shopInfo，编辑整改要获取原数据
      if (val === "新开店面" || val === "全新装修") {
        let changeInfoObj = {};
        const keysList = [
          "changeMode",
          "doorsArea",
          "cupboardArea",
          "floorNum",
          "homeAccessoryArea",
          "moreArea",
          "oneArea",
          "totalArea",
          "twoArea",
          "wardrobeArea"
        ];
        if (props.type === "add") {
          // 新增整改获取最新的shopInfo
          changeInfoObj = JSON.parse(
            JSON.stringify(shopInfoData.value, keysList)
          );
        } else if (props.type === "edit") {
          // 编辑整改获取原编辑数据
          changeInfoObj = JSON.parse(
            JSON.stringify(props.defaultData, keysList)
          );
        }
        changeInfo.value = Object.assign(changeInfo.value, changeInfoObj);
      } else {
        changeInfo.value = Object.assign(changeInfo.value, {
          changeYear: "",
          doorsArea: 0,
          cupboardArea: 0,
          floorNum: 0,
          homeAccessoryArea: 0,
          moreArea: 0,
          partArea: 0,
          oneArea: 0,
          totalArea: 0,
          twoArea: 0,
          wardrobeArea: 0
        });
      }
    };

    function initData(defaultData) {
      const _data = JSON.parse(JSON.stringify(defaultData));
      _data.changeDate = new Date(_data.changeDate);
      changeInfo.value = Object.assign(changeInfo.value, _data);
    }
    if (props.type === "edit" && props.defaultData) {
      initData(props.defaultData);
    }

    getDictData();

    return {
      dialogEditChange,
      dialogText,
      changeInfoForm,
      loading,
      ROOT_ASSP_reform_type,

      changeModel,
      closeDialog,

      changeInfo,
      totalArea,
      changeInfoRules,
      shopChangSave,
      handleChangeType
    };
  }
});
</script>
<style lang="scss" scoped>
.change-dialog {
  .content-wrapper {
    display: flex;
    flex-wrap: wrap;
    .item {
      width: 32%;
    }
  }
  .footer {
    text-align: center;
  }
}
</style>
