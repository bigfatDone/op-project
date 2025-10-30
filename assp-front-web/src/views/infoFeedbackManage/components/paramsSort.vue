<template>
  <div>
    <div style="padding-bottom: 10px">
      以下可进行拖拽，配置后导入模板则按照以下顺序展示（注：导入模板前面是固定字段，
      后面是签章信息，中间才按此处配置顺序展示）
    </div>
    <ElTableDraggable>
      <op-table
        :data="copyStorePoiList"
        ref="poiListRef"
        :maxHeight="poiListHeight"
      >
        <op-column
          v-for="column in poiListHeader"
          :key="column.key"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :showTooltip="column.showTooltip"
        >
          <template slot-scope="scope">
            <el-input
              v-if="column.key === 'qty'"
              type="number"
              v-model="scope.row[column.key]"
              oninput="if(value){value=value.replace(/[^\d]/g,'')} if(value<1){value=''} if(value>1000){value=1000}"
              @blur="sortPoiList()"
            ></el-input>
            <span class="dragItem" v-else>{{ scope.row[column.key] }}</span>
          </template>
        </op-column>
      </op-table>
    </ElTableDraggable>
  </div>
</template>

<script>
import { computed, defineComponent, ref, toRefs, watch } from "vue-demi";
import { useStore } from "@/hooks/useVueApi";
import ElTableDraggable from "element-ui-el-table-draggable";
import { useElementBounding } from "@vueuse/core";

export default defineComponent({
  name: "paramsSort",
  components: {
    ElTableDraggable
  },
  props: {},
  setup(props, { emit }) {
    const store = useStore();
    const { storePoiList } = toRefs(store.state.electronicSignature);
    const copyStorePoiList = ref([]);
    const poiListRef = ref(null);
    const { top } = useElementBounding(poiListRef);
    const poiListHeight = computed(() => {
      return window.innerHeight - top.value - 40;
    });
    const poiListHeader = [
      { name: "参数名称", key: "paramsName" },
      { name: "排序", key: "qty" }
    ];
    watch(
      storePoiList,
      (newVal, oldVal) => {
        const copyNewVal = JSON.parse(JSON.stringify(newVal));
        copyStorePoiList.value = copyNewVal;
      },
      { deep: true }
    );
    watch(copyStorePoiList, (newVal, oldVal) => {
      copyStorePoiList.value.forEach((item, index) => {
        item.qty = index + 1;
      });
      emit("setPoiList", copyStorePoiList.value);
    });
    const sortPoiList = () => {
      copyStorePoiList.value = copyStorePoiList.value.sort((a, b) => {
        return a.qty - b.qty;
      });
    };
    return {
      copyStorePoiList,
      poiListRef,
      poiListHeight,
      poiListHeader,
      sortPoiList
    };
  }
});
</script>

<style lang="scss" scoped>
.dragItem {
  cursor: pointer;
}
.dragItem:hover {
  color: var(--primary-color);
}
</style>
