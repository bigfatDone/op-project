<template>
  <div class="regionDialog">
    <div>
      <template v-if="currentRegionList.length">
        <el-tag
          class="regionTag"
          v-for="(item, index) in currentRegionList"
          :key="index"
          :closable="!disabled"
          @close="closeRegion(item)"
          >{{ getRegionName(item.pidsName) }}</el-tag
        >
      </template>

      <el-button
        type="primary"
        @click="dialogVisible = true"
        icon="el-icon-plus"
        :disabled="disabled"
        >添加</el-button
      >
    </div>
    <el-dialog title="选择发布省份" :visible.sync="dialogVisible" width="600px">
      <op-region-select
        v-model="regionCode"
        :type="2"
        :mutipleVal="true"
        @chooseRegionData="getRegionData"
      ></op-region-select>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleAddRegion(true)"
          >继续添加</el-button
        >
        <el-button type="primary" @click="handleAddRegion(false)"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref } from "vue-demi";
import { Message } from "element-ui";

export default defineComponent({
  name: "regionDialog",
  props: {
    value: {
      type: Array,
      default: () => {
        return [];
      }
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const dialogVisible = ref(false);
    const regionCode = ref(null);
    const currentRegionList = ref([]);
    const currentSelectRegion = ref({});
    const getRegionData = data => {
      currentSelectRegion.value = data;
    };
    const handleAddRegion = dialogStatus => {
      const hadRegion = currentRegionList.value.find(
        x => x.pids === currentSelectRegion.value.pids
      );
      if (!currentSelectRegion.value.pids) {
        Message("请选择发布省份");
        return;
      } else if (!hadRegion) {
        currentRegionList.value.push(currentSelectRegion.value);
      } else {
        Message("请勿选择相同发布省份");
        return;
      }
      dialogVisible.value = dialogStatus;
      regionCode.value = null;
      emit("input", currentRegionList.value);
    };
    const closeRegion = item => {
      currentRegionList.value.remove(item);
      emit("input", currentRegionList.value);
    };
    const getRegionName = region => {
      if (!region) return;
      return region.slice(3);
    };
    const initData = () => {
      currentRegionList.value = currentRegionList.value.concat(props.value);
    };
    initData();
    return {
      dialogVisible,
      regionCode,
      currentRegionList,
      getRegionData,
      handleAddRegion,
      closeRegion,
      getRegionName
    };
  }
});
</script>

<style lang="scss" scoped>
.regionDialog {
  .regionTag {
    margin-right: 5px;
  }
}
</style>
