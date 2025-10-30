<template>
  <div>
    <TableList
      ref="TableList"
      :SearchConfig="SearchConfig"
      :TableConfig="TableConfig"
      :Resource="Resource"
      :FormConfig="FormConfig"
    ></TableList>
  </div>
</template>
<script>
import TableList from '@/components/common/TableList'
import { SearchConfig, TableConfig, Resource, FormConfig } from './config/electronic-card-list.js'

export default {
  components: { TableList },
  data() {
    return {
      form: {},
      SearchConfig: SearchConfig,
      TableConfig: TableConfig,
      Resource: Resource,
      FormConfig: FormConfig,
    }
  },
}
</script>
