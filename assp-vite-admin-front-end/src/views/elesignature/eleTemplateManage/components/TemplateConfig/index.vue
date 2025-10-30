<script setup lang="ts">
import { inject, ref } from 'vue'
import ParamsSort from './ParamsSort.vue'
import SignArea from './SignArea.vue'
import TemplateParams from './TemplateParams.vue'

const emit = defineEmits(['setCoordinateParams', 'setPoiList', 'setSealsList'])
const activeElTabs = ref('params')
const formData = inject('formData')

function setCoordinateParams(data: any) {
  emit('setCoordinateParams', data)
}
function setPoiList(val: any) {
  emit('setPoiList', val)
}
function setSealsList(val: any) {
  emit('setSealsList', val)
}
</script>

<template>
  <el-tabs v-model="activeElTabs" class="demo-tabs" type="border-card">
    <el-tab-pane label="参数库" name="params">
      <template-params :form-data="formData" @set-coordinate-params="setCoordinateParams" />
    </el-tab-pane>
    <el-tab-pane label="配置区" name="signArea">
      <sign-area @set-coordinate-params="setCoordinateParams" @set-seals-list="setSealsList" />
    </el-tab-pane>
    <el-tab-pane label="参数顺序配置" name="paramsSort">
      <params-sort @set-poi-list="setPoiList" />
    </el-tab-pane>
  </el-tabs>
</template>
