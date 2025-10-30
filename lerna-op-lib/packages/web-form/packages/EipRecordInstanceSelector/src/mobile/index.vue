<template>
  <div>
    <record-instance-selector
      v-model="value"
      :appendToBody="true"
      :config="config"
      :ganged="ganged"
      :validate="validate"
      :name="inputName"
      :permission="permission"
      :isInvented="isInvented"
      :labelName="labelName"
      @onConfirm="onConfirm"
      @onRemove="onRemove"
    ></record-instance-selector>
  </div>
</template>

<script>
import RecordInstanceSelector from './RecordInstanceSelector.vue'
import validateName from '@/mixins/validate-name.js'

export default {
  mixins: [validateName],
  name: 'EipRecordInstanceSelector',
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    config: Object,
    ganged: Object,
    isInvented: Boolean,
    labelName: String,
    appendToBody: {
      type: Boolean,
      default: false,
    },
  },
  components: { RecordInstanceSelector },
  data() {
    return {
      data: [],
      tableColumns: [
        { prop: 'instSubject', label: '标题', width: '280' },
        { prop: 'instId', label: '编码', width: '160' },
        { prop: 'processName', label: '名称', width: '160' },
        { prop: 'createDt', label: '创建时间', width: '160' },
      ],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0,
        showTotal: true,
      },
    }
  },
  mounted() {},
  created() {},
  methods: {
    onConfirm(data) {
      this.$emit('input', data)
    },
    onRemove() {
      this.$emit('input', '')
    },
  },
}
</script>

<style scoped></style>
