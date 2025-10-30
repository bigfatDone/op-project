<template>
  <div>
    <process-es-list
      :params="params"
      :header="tableHeader"
      :exportData="exportData"
      :showTitle="true"
      :showSearch="true"
      :immediated="false"
      :businessYear="businessYear"
      :businessType="businessType"
      @paramsChange="paramsChange"
    >
      <template v-slot:summaryButtons="{ data }">
        <el-button @click="handleClick(data)">测试</el-button>
      </template>
    </process-es-list>
  </div>
</template>
<script>
export default {
  data() {
    return {
      businessYear: '2022',
      businessType: '调整补贴',
      params: {
        rolePlatformType: 'ASSP',
        processInstanceParam: {
          tenantId: {
            value: ['ASSP'],
            queryType: 'IN',
          },
          status: {
            queryType: 'IN',
            value: ['APPLYING', 'REJECT', 'ERROR', 'END', 'STOP'],
          },
        },
        formTableParam: [],
        pageSize: 5,
      },
      tableHeader: [
        {
          label: '标题',
          prop: 'name',
        },
        {
          label: '流程编号',
          prop: 'id',
        },
        {
          label: '审核状态',
          prop: 'statusName',
        },
        {
          label: '当前节点',
          prop: 'groupTaskName',
        },
        {
          label: '门店名称',
          prop: 'dyfo_ad_subsidy_assp_ba.shop_name',
        },
        {
          label: '实际补贴总金额',
          prop: 'dyfo_subsidy_bpm.amountMoney',
          nested: true,
        },
        {
          label: 'BPM创建',
          prop: 'dyfo_subsidy_bpm.bpmStatusName',
          nested: true,
        },
        {
          label: '所属事业线',
          prop: 'dyfo_ad_subsidy_assp_ba.belong_classify_type_name',
          nested: true,
        },
        {
          label: '关联活动',
          prop: 'dyfo_ad_subsidy_assp_ba.activity_name',
          nested: true,
        },
        {
          label: '填报提交时间',
          type: 'date',
          prop: 'startTime',
          width: '180',
        },
      ],
      exportData: {
        rolePlatformType: 'ASSP',
        exportFileName: '商场申报记录',
        exportSheets: [
          {
            sheetName: '商场申报记录',
            headers: [
              {
                headerName: '标题',
                field: 'name',
              },
              {
                headerName: '流程编号',
                field: 'id',
              },
              {
                headerName: '审核状态',
                field: 'status',
              },
              {
                headerName: '当前节点',
                field: 'groupTaskName',
              },
              {
                label: '门店名称',
                prop: 'dyfo_ad_subsidy_assp_ba.shop_name',
              },
              {
                headerName: '实际补贴总金额',
                field: 'dyfo_subsidy_bpm.amountMoney',
              },
              {
                headerName: 'BPM创建',
                field: 'starterUserName',
              },
              {
                headerName: '所属事业线',
                field: 'dyfo_ad_subsidy_assp_ba.belong_classify_type_name',
              },
              {
                headerName: '关联活动',
                field: 'dyfo_ad_subsidy_assp_ba.activity_name',
              },
              {
                headerName: '填报提交时间',
                field: 'startTime',
                format: {
                  type: 'TIME',
                  timeFormat: 'yyyy-MM-dd HH:mm:ss',
                },
              },
            ],
          },
        ],
      },
    }
  },
  mounted() {
    setTimeout(() => {
      this.getD()
    }, 1000)
  },
  methods: {
    handleClick(val) {
      console.log('val1', val)
    },
    getD() {
      let baSearchParams = {
        business_year: '2022',
        belong_classify_type: 'OP-YG0',
        org_code: 'S000044',
        business_type: '调整补贴',
      }
      let basic = this.getFlowCenterParams('dyfo_ad_subsidy_assp_ba', baSearchParams)
      this.params.formTableParam.push(basic)
      this.exportData.formTableParam = this.params.formTableParam
      this.exportData.processInstanceParam = this.params.processInstanceParam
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
    paramsChange(params) {
      console.log(params)
    },
  },
}
</script>
