<script setup lang="ts">
import { OpColumn, OpTable } from '@oppein/vue-component-plus'
import { useElementBounding, useMouse } from '@vueuse/core'
import { computed, ref } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import AddSign from './AddSgin.vue'
import { useElesignatureStore } from '/@/store/modules/elesignature.ts'
import useElesignCoordinate from '/@/views/elesignature/hooks/elesignCoordinate.ts'

const emit = defineEmits(['setCoordinateParams', 'setSealsList'])
const useElesignature = useElesignatureStore()
const { translatePoi, judgePoiInPdf } = useElesignCoordinate()
const { sealsList } = storeToRefs(useElesignature)
const { x: poix, y: poiy } = useMouse()
const signListRef = ref(null)
const { top } = useElementBounding(signListRef as any)
const signCollapse = ref(['1', '2'])

const signAreaBox = ref(['签章/签名域'])

const header = ref([
  {
    label: '签署主体',
    value: 'signMainBody',
    type: null,
    width: null,
  },
  {
    label: '签章用户分类',
    value: 'sealUserType',
    type: null,
    width: null,
  },
  {
    label: '签署日期',
    value: 'dateFormat',
    value2: 'signTime',
    template: (h: any, props: any) => {
      return props.row.signTime ? props.row.signTime.dateFormat : '无'
    },
    type: null,
    width: null,
  },
  {
    label: '签署方',
    value: 'sealName',
    type: null,
    width: null,
  },
])
const paramsTableData = ref({
  allList: [],
  list: [],
  pageNo: 1,
  pageSize: 20,
  total: 0,
})

const signListHeight = computed(() => {
  return window.innerHeight - top.value - 150
})
const addSignRef = ref<any>(null)
const addSign = ref({
  x: '',
  y: '',
})

//拖拽结束的事件
const onEnd = () => {
  addSign.value.x = poix.value.toString()
  addSign.value.y = poiy.value.toString()
  const { left, bottom } = translatePoi(Number(addSign.value.x), Number(addSign.value.y))
  if (!judgePoiInPdf(left, bottom)) {
    return
  }
  addSignRef.value.showDialog()
}
function updataSign(data: any) {
  emit('setCoordinateParams', Object.assign({}, addSign.value, data))
}
function onDragEnd() {
  emit('setSealsList', sealsList.value)
}
</script>

<template>
  <div class="signAreaDiv">
    <el-collapse v-model="signCollapse">
      <el-collapse-item name="1" title="签章">
        <div class="signArea">
          <div class="signAreaMsg">请拖动下方图标到文档签章/签名区域</div>
          <vue-draggable v-model="signAreaBox" @end="onEnd">
            <div v-for="(item, index) in signAreaBox" :key="index" class="signAreaBox">{{ item }}</div>
          </vue-draggable>
        </div>
      </el-collapse-item>
      <el-collapse-item name="2" title="签章信息">
        <template #title>
          <span>签章信息</span>
          <span style="color: red">（按照以下顺序签章，可进行拖拽，集团章请移到最后签）</span>
        </template>
        <vue-draggable v-model="sealsList" :animation="150" target="tbody" @end="onDragEnd">
          <op-table ref="signListRef" class="signList" :data="sealsList" :max-height="signListHeight">
            <op-column
              v-for="column in header"
              :key="column.value"
              align="center"
              :label="column.label"
              :prop="column.value"
              :template="column.template"
              :type="column.type"
              :width="column.width"
            />
          </op-table>
        </vue-draggable>
      </el-collapse-item>
    </el-collapse>
    <add-sign ref="addSignRef" @updata-sign="updataSign" />
  </div>
</template>

<style lang="scss" scoped>
.signAreaDiv {
  .signArea {
    text-align: center;
    .signAreaMsg {
      color: #999;
    }
    .signAreaBox {
      width: 100px;
      height: 100px;
      margin: 10px auto;
      line-height: 100px;
      color: #f56c6c;
      cursor: move;
      background-color: #fcebed;
    }
  }
  .dragItem {
    cursor: move;
  }
  .signList :deep(.el-table__row) {
    cursor: move;
  }
}
</style>
