<template>
  <div class="flow-record" id="flow-record">
    <div class="flow-record__title" v-if="!hiddenTitle">处理记录</div>
    <div class="flow-record__container">
      <op-table :data="listComment" :maxHeight="500">
        <op-column type="index" width="50" align="center" label="序号" :index="descIndex" />
        <op-column
          v-for="column in tableHeaders"
          :key="column.key"
          :type="column.type"
          :width="column.width"
          :min-width="column.minWidth"
          :label="column.name"
          :template="column.template"
          :tooltipTemplate="column.tooltipTemplate"
          :prop="column.key"
          :showTooltip="column.showTooltip"
        ></op-column>
      </op-table>
    </div>
  </div>
</template>
<script>
import { getLabelInOptions } from '@/helper/tool'
import { COMMENT_TYPE } from '../enum'
import ProcessInstanceApi from '@/api/processInstance'
import PropsMixins from './mixins/props'
export default {
  mixins: [PropsMixins],
  name: 'flow-record',
  data() {
    return {
      listComment: [],
      tableHeader: [
        // { name: '审批候选人', key: 'sysPlatform' },
        { name: '审批人', minWidth: 150, key: 'candidate' },
        { name: '处理人', minWidth: 150, key: 'assignee' },
        {
          name: '处理意见',
          key: 'comment',
          minWidth: 700,
          showTooltip: true,
          template: (h, { row }) => {
            return h(
              'div',
              {
                class: {
                  commentColumn: true,
                },
              },
              row.comment ? row.comment : ''
            )
          },
          tooltipTemplate: (h, { row }) => {
            return h('div', row.comment ? row.comment : '')
          },
        },
        {
          name: '处理情况',
          minWidth: 150,
          key: 'type',
          template: (h, { row }) => {
            let value = getLabelInOptions(row.type, COMMENT_TYPE)
            return h('span', value)
          },
        },
        // { name: '创建时间', width: 160, key: 'gasd', type: 'date' },
        { name: '操作时间', width: 160, key: 'time', type: 'date' },
        { name: '处理步骤', minWidth: 150, key: 'activityName' },
      ],
    }
  },
  computed: {
    tableHeaders() {
      let headers = this.tableHeader
      console.log(this.hiddenAssignee)
      console.log(this.hiddenComment)
      if (this.hiddenAssignee) {
        headers = headers.filter(header => header.key !== 'assignee')
      }
      if (this.hiddenComment) {
        headers = headers.filter(header => header.key !== 'comment')
      }

      return headers
    },
  },
  methods: {
    descIndex(index = 0) {
      if (!this.listComment) return 0
      return this.listComment.length - index
    },
    async getCommentList() {
      if (this.list && this.list.length) return
      const { status, data } = await ProcessInstanceApi.listComment({
        processInstanceId: this.instId,
      })
      if (status) {
        this.listComment = data
      }
    },
  },
  created() {
    this.listComment = this.list || []
  },
  mounted() {
    this.getCommentList()
  },
}
</script>
<style lang="scss" scoped>
@import '@/styles/mixins.scss';
.flow-record {
  &__title {
    @include flow-component-title;
  }
  &__container {
    padding: 0 1em;
  }
}
</style>
<style>
.commentColumn {
  display: -webkit-box;
  text-overflow: ellipsis;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  white-space: break-spaces;
}
</style>
