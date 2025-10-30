<template>
  <el-col :span="8" v-if="isGroup" style="line-height: 2.4;">
    <span class="switchText" :class="{ activeText: !isMyData }">全部</span>
    <el-switch class="isAll" v-model="isMyData"> </el-switch>
    <el-button
      class="switchText myMarket"
      :class="{ activeText: isMyData }"
      :disabled="!isMyData"
      type="text"
      @click="selectData"
      >我的省份和中渠道</el-button
    >
    <el-dialog
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      width="500px"
      title="我的省份和中渠道"
      :append-to-body="true"
    >
      <el-form label-width="60px">
        <el-form-item label="省份:">
          <el-select
            v-model="data.province"
            multiple
            size="medium"
            filterable
            placeholder="请选择省份"
            style="width: 100%;"
          >
            <el-option
              v-for="(item, index) in allProvinces"
              :key="index"
              :label="item.name"
              :value="item.name"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="中渠道:">
          <el-select
            v-model="data.midChannel"
            multiple
            size="medium"
            filterable
            placeholder="请选择中渠道"
            style="width: 100%;"
          >
            <el-option
              v-for="(item, index) in ROOT_MARKET_CHANNEL_L2TYPE"
              :label="item.label"
              :value="item.value"
              :key="index"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible.value = false">关 闭</el-button>
        <el-button type="primary" @click="confirm">保 存</el-button>
      </div>
    </el-dialog>
  </el-col>
</template>
<script>
import { defineComponent, ref, watch, computed } from "@vue/composition-api";
import uc from "@/api/uc";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

export default defineComponent({
  props: {
    isGroup: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const isMyData = ref(false);
    const dialogVisible = ref(false);
    let myData = localStorage.getItem("myProvinceAndMidchannel");
    const data = ref(
      myData ? JSON.parse(myData) : { province: "", midChannel: "" }
    );
    const allProvinces = ref([]);
    const { ROOT_MARKET_CHANNEL_L2TYPE, getDictData } = useDictData([
      "ROOT_MARKET_CHANNEL_L2TYPE",
      "ROOT_category"
    ]);
    getDictData();
    watch([isMyData], (newValue, old) => {
      emit("refresh");
    });
    async function getRegoin(val) {
      const res = await uc.getRegionListByPid({ regionPid: val });
      if (res.status) {
        return res.data;
      }
      return [];
    }
    const selectData = async () => {
      if (!allProvinces.value.length) {
        allProvinces.value = await getRegoin(1);
      }
      dialogVisible.value = true;
    };
    const confirm = () => {
      localStorage.setItem(
        "myProvinceAndMidchannel",
        JSON.stringify(data.value)
      );
      dialogVisible.value = false;
      emit("refresh");
    };
    return {
      isMyData,
      dialogVisible,
      ROOT_MARKET_CHANNEL_L2TYPE,
      allProvinces,
      data,
      confirm,
      selectData
    };
  }
});
</script>
<style scoped lang="scss">
.isAll {
  margin: auto 10px;
}
.switchText {
  display: inline-block;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
  vertical-align: middle;
}
.activeText {
  color: var(--primary-color);
}
.myMarket {
  cursor: pointer;
  text-decoration: underline;
}
</style>
