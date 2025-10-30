<template>
  <div>
    <org-area-selector
      v-model="value"
      :appendToBody="true"
      :config="config"
      :ganged="ganged"
      :single="single"
      :name="inputName"
      :permission="permission"
      :data="data"
      :table-columns="tableColumns"
      :pagination="pagination"
      @load="onLoadData"
      @onConfirm="onConfirm"
      @onRemove="onRemove"
    ></org-area-selector>
  </div>
</template>

<script>
import OrgAreaSelector from './OrgAreaSelector.vue'
import utils from '@/core/hotent-ui-util.js'
import validateName from '@/mixins/validate-name.js'
import uc from '@/api/uc'
import { i } from '@oppein/oppein-component/lib/es/utils'
import { FLOW_CENTER_STATUS } from '@/helper/constant'

export default {
  name: 'EipOrgAreaSelector',
  mixins: [validateName],
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    config: Object,
    ganged: Object,
    appendToBody: {
      type: Boolean,
      default: false,
    },
  },
  components: { OrgAreaSelector },
  data() {
    return {
      data: [],
      tableColumns: [
        { prop: 'index', label: '序号', type: 'index', width: '50' },
        { prop: 'name', label: '区域名称', width: '150' },
        { prop: 'regionStrName', label: '区域', width: '150' },
        { prop: 'marketRankName', label: '市场级别', width: '100' },
        { prop: 'code', label: '事业线区域编码', width: '120' },
        { prop: 'belongMarketClassifyName', label: '所属事业线', width: '150' },
        { prop: 'createByName', label: '创建人', width: '150' },
        { prop: 'createDate', label: '创建时间', type: 'timestamp', width: '150' },
        { prop: 'updateByName', label: '最后维护人', width: '150' },
        { prop: 'updateDate', label: '最后维护时间', type: 'timestamp', width: '150' },
      ],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0,
        showTotal: true,
      },
    }
  },
  mounted() {},
  created() {},
  methods: {
    onConfirm(name) {
      if (!name.length) {
        this.$emit('input', '')
        return
      }
      this.$emit('input', name)
    },
    onRemove() {
      // this.$emit('input', '')
    },
    onLoadData(postData, callback) {
      const params = {
        ...postData,
        pageNo: postData.page,
        pageSize: this.pagination.pageSize,
      }
      delete params.page
      uc.getMarketManageAreaPageListByCon(params)
        .then(res => {
          if (res) {
            this.data = res.data.records
            this.pagination.total = res.data.total
          }
        })
        .finally(() => {
          callback && callback()
        })
    },
  },
}
</script>

<style scoped></style>
