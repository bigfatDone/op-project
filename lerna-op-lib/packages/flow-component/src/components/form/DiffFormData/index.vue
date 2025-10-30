<template>
  <div class="diff-form-data">
    <el-row :gutter="10">
      <el-col :span="16">
        <op-table :data="tableData" :max-height="600" :loading="loading">
          <op-column
            v-for="column in tableHeaders"
            :key="column.key"
            :label="column.name"
            :prop="column.key"
            :type="column.type"
          ></op-column>
          <op-column label="操作" width="120">
            <template slot-scope="scope">
              <el-button type="text" @click="handleClick(scope.row, scope.$index, 'diff')">查看修改 </el-button>
              <el-button type="text" @click="handleClick(scope.row, scope.$index, 'code')">数据 </el-button>
            </template>
          </op-column>
        </op-table></el-col
      >
      <el-col :span="8" class="diff">
        <div class="diff-header">
          <span class="title">数据修改明细</span>
        </div>
        <div class="diff-info" v-if="showType">
          <span v-if="filterDiffResult.length" class="item">
            {{ `合计操作量：${filterDiffResult.length}` }}
          </span>
          <span class="item">
            {{ `操作人：${currentActionInfo.user}` }}
          </span>
          <span class="item">
            {{ `操作时间：${currentActionInfo.date}` }}
          </span>
        </div>
        <div class="diff-filter">
          <el-select v-model="selectedKey" placeholder="请选择过滤字段" filterable clearable style="width: 360px">
            <el-option v-for="item of keyList" :key="item.value" :label="item.label" :value="item.value"></el-option>
          </el-select>
        </div>

        <div class="diff-container">
          <code v-if="showType === 'code'">{{ currentJSON }}</code>
          <div v-else-if="showType === 'diff'">
            <template v-if="filterDiffResult.length">
              <el-descriptions
                :labelStyle="{ width: '80px', flexShrink: 0 }"
                :column="1"
                v-for="item of filterDiffResult"
                class="diff-item"
              >
                <el-descriptions-item label="操作类型">{{ item.typeName }}</el-descriptions-item>
                <el-descriptions-item label="字段key">{{ item.key }}</el-descriptions-item>
                <el-descriptions-item label="表名">{{ item.tableName }}</el-descriptions-item>
                <el-descriptions-item label="字段名">{{ item.keyName }}</el-descriptions-item>
                <el-descriptions-item label="原值" :span="1">{{ item.pval }}</el-descriptions-item>
                <el-descriptions-item label="修改值" :span="1">{{ item.nval }}</el-descriptions-item>
                <el-descriptions-item label="原子表索引" v-if="item.pIndex !== undefined">{{
                  item.pIndex
                }}</el-descriptions-item>
                <el-descriptions-item label="新子表索引" v-if="item.nIndex !== undefined">{{
                  item.nIndex
                }}</el-descriptions-item>
              </el-descriptions>
            </template>
            <template v-else>
              <div>{{ selectedKey ? '该字段没有修改记录' : '没有修改表单数据' }}</div>
            </template>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>
<script>
import { defineComponent, ref, computed } from 'vue-demi'
import formApi from '@/api/form'
import dataFilter from '@/helper/date'
import { diffJsonData, translateType } from './handler'

import useFilterResult from './filterResult'

export default defineComponent({
  name: 'diff-form-data',
  props: {
    businessKey: {
      type: String,
    },
    formDataGateway: {
      type: String,
    },
  },
  setup(props) {
    const loading = ref(false)
    const tableData = ref([])
    const tableHeaders = [
      {
        name: '操作人',
        key: 'changeUser',
      },
      {
        name: '操作节点',
        key: 'changeNode',
      },
      {
        name: '操作时间',
        key: 'changeDt',
        type: 'date',
      },
    ]

    let prevCode = ''
    const currentJSON = ref('')
    const diffResult = ref([])
    const showType = ref('')
    const currentActionInfo = ref({
      user: '',
      date: '',
    })

    const getDiffData = () => {
      loading.value = true
      formApi
        .getLogByBizId({ bizId: props.businessKey }, props.formDataGateway || '')
        .then(res => {
          tableData.value = res.map(item => {
            let changeNode
            if (item.extendData) {
              const extendData = JSON.parse(item.extendData)
              changeNode = extendData.scenario == 'MODIFY_SYNC' ? '后台流程单修改' : extendData.taskName
            }
            return {
              ...item,
              changeNode,
            }
          })
          if (res.length > 0) {
            let formInstanceId = ''
            const formData = JSON.parse(res[0].afterChange)
            Object.values(formData).forEach(obj => {
              formInstanceId = obj.form_instance_id
              if (formInstanceId) {
                return
              }
            })
            getKeyList(formInstanceId)
          }
        })
        .finally(() => {
          loading.value = false
        })
    }

    function resetData(obj) {
      const initObj = {}
      Object.keys(obj).forEach(tableKey => {
        initObj[tableKey] = {}
        Object.keys(obj[tableKey]).forEach(key => {
          if (Array.isArray(obj[tableKey][key])) {
            initObj[tableKey][key] = []
          } else if (key === 'initData') {
            initObj[tableKey].initData = obj[tableKey].initData
          } else {
            initObj[tableKey][key] = ''
          }
        })
      })
      return initObj
    }

    const handleClick = (row, index, type) => {
      currentActionInfo.value.date = dataFilter(row.changeDt)
      currentActionInfo.value.user = row.changeUser
      currentJSON.value = JSON.parse(row.afterChange)
      diffResult.value = []
      if (index > 0) {
        prevCode = JSON.parse(tableData.value[index - 1].afterChange)
        diffJsonData(prevCode, currentJSON.value, diffResult.value)
      } else {
        prevCode = null
        const _newValue = resetData(currentJSON.value)

        diffJsonData(_newValue, currentJSON.value, diffResult.value)
      }
      diffResult.value.forEach(item => {
        item.typeName = translateType(item.type)
        const { keyName, tableName } = translateKeyName(item.key)
        item.keyName = keyName
        item.tableName = tableName
      })

      showType.value = type
    }

    const { keyList, getKeyList, selectedKey, filterDiffResult, translateKeyName } = useFilterResult(diffResult)

    return {
      loading,
      tableData,
      tableHeaders,

      currentJSON,
      showType,
      currentActionInfo,

      getDiffData,
      handleClick,

      keyList,
      selectedKey,
      filterDiffResult,
    }
  },
})
</script>
<style lang="scss" scoped>
.diff {
  &-container {
    height: 60vh;
    overflow-y: auto;
    margin-top: 12px;
  }
  &-header {
    .title {
      font-weight: 600;
      font-size: 18px;
    }
  }
  &-info {
    margin-top: 12px;
    .item {
      margin-right: 8px;
    }
  }
  .diff-item {
    margin: 12px 0;
    border-bottom: 1px solid #ccc;
  }
  .diff-filter {
    margin-top: 1em;
  }
}
</style>
