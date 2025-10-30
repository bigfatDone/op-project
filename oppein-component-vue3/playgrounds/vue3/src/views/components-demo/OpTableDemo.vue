<script setup lang="tsx">
import { OpAdvanceSearch, OpColumn, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import { ref } from 'vue'

const data = ref([
  { test: '123aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', label: '测试', test2: 'ssss' },
  { test: 'asb', label: '阿萨德', test2: '222222233' },
])
const header = [
  {
    prop: 'test',
    label: '测试',
    showTooltip: true,
    headerTooltip: '这是一个测试',
    width: 120,
  },
  {
    prop: 'test2',
    label: '测试2',
    showTooltip: true,
    headerTooltip: '这是一个测试',
    width: 120,
  },
  {
    prop: 'label',
    label: '描述',
    fixed: 'right',
    template: (h: any, props: any) => {
      return (
        <el-button onClick={() => { console.log(props) }}>
          操作
        </el-button>
      )
    },
  },
]

setTimeout(() => {
  data.value.push({ test: '1232', label: '测试2', test2: '33333' })
}, 2000)

async function handleClick() {
}
</script>

<template>
  <div>
    <el-button type="primary" @click="handleClick">
      搜索
    </el-button>
    <!-- <OpTableHeaderConfig table-id="test" /> -->
    <OpTable :data="data" table-id="test">
      <OpColumn
        v-for="column in header"
        :key="column.prop"
        :fixed="column.fixed"
        :width="column.width"
        :label="column.label"
        :prop="column.prop"
        :header-tooltip="column.headerTooltip"
        :show-tooltip="column.showTooltip"
        :template="column.template"
      />
    </OpTable>
  </div>
</template>
