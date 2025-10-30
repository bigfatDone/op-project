<template>
  <div class="rel-flow">
    <el-input
      :name="inputName"
      v-validate="inputValidate"
      v-model="inputVal"
      style="display: none;"
    ></el-input>
    <el-table :data="tableData" style="width: 100%">
      <el-table-column type="expand">
        <template slot-scope="props">
          <div class="process-info">
            <div class="summary">
              <span class="text">流程编码：{{ props.row.id }}</span>
              <span class="text">审批状态：{{ props.row.statusName }}</span>
              <el-button
                @click="openDetail(props.row.id)"
                type="primary"
                size="mini"
                >查看表单</el-button
              >
            </div>
            <div>
              <div class="text">处理记录：</div>
              <flow-record
                :instId="props.row.id"
                :hidden-title="true"
              ></flow-record>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="流程标题" prop="name"></el-table-column>
      <el-table-column
        label="发起人"
        prop="starterUserName"
        width="150"
      ></el-table-column>
      <el-table-column label="发起时间" prop="startTime" width="180">
      </el-table-column>
    </el-table>
  </div>
</template>
<script>
import VRuntimeTemplate from '@/components/vRuntimeTemplate/index'
import validateName from '@/mixins/validate-name.js'
import utils from '@/core/utils.js'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import elementDate from 'element-ui/lib/utils/date'
import flowApi from '@/api/flow'
import { FLOW_CENTER_STATUS } from '@/helper/constant'
import baseUrlInst from '@/request/baseURL'
export default {
  name: 'eipRelFlow',
  mixins: [validateName, sub_pio_mixin],
  components: {
    VRuntimeTemplate,
  },
  props: ['modelName', 'validate', 'permission', 'searchConfig', 'value'],
  data() {
    return {
      inputVal: '',
      tableData: [],
    }
  },
  watch: {
    inputVal: function(newVal, oldVal) {
      this.$emit('input', newVal)
    },
  },
  computed: {
    inputValidate: function() {
      var validateObj = {}
      let requiredObj = {}
      if (this.validate) {
        requiredObj = {
          required: true,
        }
      }
      return utils.addRequiredOrNot(
        this.permission,
        requiredObj,
        validateObj,
        this
      )
    },
    instIds() {
      if (this.value) {
        return this.value.split(',')
      } else {
        return []
      }
    },
  },
  methods: {
    search() {
      if (this.instIds.length === 0) return
      const params = {
        processInstanceParam: {
          id: {
            value: this.instIds,
            queryType: 'IN',
          },
        },
        pageNo: 1,
        pageSize: 50,
      }
      flowApi.getFlowInstListByEs(params).then(res => {
        this.tableData = res.records.map(item => {
          item.startTime = elementDate.format(
            item.startTime,
            'yyyy-MM-dd HH:mm:ss'
          )
          item.statusName = FLOW_CENTER_STATUS[item.status]
          return item
        })
      })
    },
    openDetail(id) {
      const flowUrl = baseUrlInst.getBaseUrl().flowCenter
      window.open(flowUrl + '/work-flow/instance-flow?instId=' + id)
    },
  },
  mounted() {
    this.search()
  },
}
</script>
<style lang="scss" scoped>
.process-info {
  padding-left: 58px;
  .summary {
    span {
      padding-right: 2em;
    }
  }
  .text {
    font-weight: 600;
  }
}
</style>
