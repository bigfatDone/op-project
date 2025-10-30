<template>
  <div>
    <TableList
      ref="TableList"
      :SearchConfig="SearchConfig"
      :TableConfig="TableConfig"
      :Resource="Resource"
      :FormConfig="FormConfig"
      :extraFormItem="extraFormItem"
    ></TableList>
  </div>
</template>
<script>
import TableList from '@/components/common/TableList'
import {
  SearchConfig,
  TableConfig,
  Resource,
  FormConfig,
  extraFormItem,
} from './config/red-packet-exhcange-record-count-list.js'

export default {
  components: { TableList },
  data() {
    return {
      form: {},
      SearchConfig: SearchConfig,
      TableConfig: TableConfig,
      Resource: Resource,
      FormConfig: FormConfig,
      extraFormItem: extraFormItem,
    }
  },
}
</script>
