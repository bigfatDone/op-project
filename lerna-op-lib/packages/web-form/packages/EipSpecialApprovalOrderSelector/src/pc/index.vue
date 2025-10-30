<template>
  <div>
    <special-approval-order-selector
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
    ></special-approval-order-selector>
  </div>
</template>

<script>
import SpecialApprovalOrderSelector from './SpecialApprovalOrderSelector.vue'
import utils from '@/core/hotent-ui-util.js'
import validateName from '@/mixins/validate-name.js'
import form from '@/api/form'
import { i } from '@oppein/oppein-component/lib/es/utils'
import { FLOW_CENTER_STATUS } from '@/helper/constant'

export default {
  name: 'EipSpecialApprovalOrderSelector',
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
  components: { SpecialApprovalOrderSelector },
  data() {
    return {
      data: [],
      tableColumns: [
        { prop: 'business_year', label: '制度所属年份', width: '100' },
        { prop: 'name', label: '标题', width: '320' },
        { prop: 'id', label: '流程编号', width: '150' },
        { prop: 'business_type', label: '补贴类型', width: '150' },
        { prop: 'statusName', label: '审核状态', width: '100' },
        { prop: 'belong_classify_type_name', label: '所属事业部', width: '150' },
        {
          prop: 'he_gao_hui_zon_ye_wu_shen_he_yi_jian',
          label: '合稿汇总业务审核意见',
          tipField: 'he_gao_hui_zon_ye_wu_shen_he_yi_jian',
          width: '200',
        },
        { prop: 'startTime', label: '创建时间', type: 'timestamp', width: '150' },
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
    onConfirm(id) {
      if (!id.length) {
        this.$emit('input', '')
        return
      }
      this.$emit('input', id)
    },
    onRemove() {
      // this.$emit('input', '')
    },
    onLoadData(postData, callback) {
      let bizParams = {},
        baSearchParams = {},
        params = {
          rolePlatformType: 'ASSP',
          processInstanceParam: {
            tenantId: {
              value: ['ASSP'],
              queryType: 'IN',
            },
            // status: {
            //   queryType: 'IN',
            //   value: ['APPLYING', 'REJECT', 'ERROR', 'END', 'STOP'],
            // },
          },
          formTableParam: [],
          pageSize: this.pagination.pageSize,
        }
      if (postData.name) {
        params.processInstanceParam.name = {
          value: [postData.name],
          queryType: 'LIKE',
        }
      }
      if (postData.id) {
        params.processInstanceParam.id = {
          value: Array.isArray(postData.id) ? postData.id : [postData.id],
          queryType: 'IN',
        }
      }
      if (postData.status) {
        params.processInstanceParam.status = {
          value: [postData.status],
          queryType: 'IN',
        }
      }
      let basic = this.getFlowCenterParams('dyfo_ad_subsidy_assp_ba', postData.baSearchParams)
      let biz = this.getFlowCenterParams('dyfo_tpsq_biz_item', postData.bizParams)
      let tp = this.getFlowCenterParams('dyfo_tpsq_biz', postData.tpParams)
      params.formTableParam.push(basic)
      params.formTableParam.push(biz)
      params.formTableParam.push(tp)
      if (postData && postData.pageBean) {
        params.pageSize = postData.pageBean.pageSize
      }
      form
        .getFlowInstListByEs(params)
        .then(res => {
          if (res) {
            this.data = res.records.map(i => {
              i.business_year = i.dyfo_ad_subsidy_assp_ba.business_year
              i.business_type = i.dyfo_ad_subsidy_assp_ba.business_type
              i.belong_classify_type_name = i.dyfo_ad_subsidy_assp_ba.belong_classify_type_name
              i.he_gao_hui_zon_ye_wu_shen_he_yi_jian = i.dyfo_tpsq_biz.he_gao_hui_zon_ye_wu_shen_he_yi_jian
              i.statusName = FLOW_CENTER_STATUS[i.status]
              return i
            })
            this.pagination.page = res.current
            this.pagination.pageSize = res.size
            this.pagination.total = res.total
          }
        })
        .finally(() => {
          callback && callback()
        })
    },
    getFlowCenterParams(table, searchParams) {
      const signList = ['LIKE', 'EQ', 'IN']
      const _params = {
        formTableName: table,
        selectFieldList: [],
      }
      if (searchParams) {
        for (let key in searchParams) {
          if (signList.includes(key.toLocaleUpperCase())) {
            const [[_key, _value]] = Object.entries(searchParams[key])
            _params.selectFieldList.push({
              fieldName: _key,
              value: typeof _value === 'string' ? [_value] : _value,
              queryType: key.toLocaleUpperCase(),
            })
          } else {
            // 1、{key:value}, 搜索key=value的数据
            _params.selectFieldList.push({
              fieldName: key,
              value: Array.isArray(searchParams[key]) ? searchParams[key] : [searchParams[key]],
              queryType: 'LIKE',
            })
          }
        }
      }
      return _params
    },
  },
}
</script>

<style scoped></style>
