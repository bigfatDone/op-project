<template>
  <div style="height: 100%; width: 100%;">
    <list-component ref="listComponent" :search-fields="searchFields" :load="loadData">
      <template v-slot:tools> </template>
      <template>
        <op-column type="index" width="50" align="center" label="序号" fixed="left"/>
        <op-column prop="name" label="名称" :min-width="400" fixed="left">
          <template v-slot="{ row }">
            <el-link type="primary" @click="handleAction(row, 'detail')" title="编辑流程">{{ row.name }}</el-link>
          </template>
        </op-column>
        <op-column prop="businessKey" width="180" label="流程实例编号">
          <template v-slot="{ row }">
            <div style="font-weight: 600; color: #333333">{{ row.id }}</div>
          </template>
        </op-column>
        <op-column prop="processDefinitionId"
                   label="流程定义ID"
                   width="200">
          <template v-slot="{ row }">
            <div style="cursor: pointer;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;"
                 @click="copyText(row.processDefinitionId)">{{ row.processDefinitionId }}</div>
          </template>
        </op-column>
        <op-column prop="status" label="状态" width="80" :sortable="true" >
          <template v-slot="{row}">
            {{row.status | statusLabel}}
          </template>
        </op-column>
        <op-column prop="starter" label="发起人" width="100" :sortable="true" />
        <op-column label="有效时间" width="180">
          <template v-slot="{ row }">
            <div style="font-weight: 400; text-align: left">
              <div>开始时间:{{ row.startTime | dateFormat }}</div>
              <div v-if="row.endTime">结束时间:{{ row.endTime | dateFormat }}</div>
            </div>
          </template>
        </op-column>
        <op-column prop="finished" label="是否结束" width="80" v-if="finished == 'all'">
          <template v-slot="{ row }">
            <el-tag type="primary" v-if="row.finished">是</el-tag>
            <el-tag v-else>否</el-tag>
          </template>
        </op-column>
        <op-column prop="tenantId" label="应用编码" width="100" />
        <op-column :width="finished == 'all' ? 280 : 380" label="操作" fixed="right" >
          <template v-slot="{ row }">
            <template v-if="!row.finished && finished !== 'all'">
              <!-- 编辑 -->
              <el-button size="mini" @click="handleAction(row, 'suspend')" type="warning" v-if="!row.activable"
              >挂起</el-button
              >
              <el-button size="mini" @click="handleAction(row, 'activate')" type="success" v-else>激活</el-button>
              <el-button size="mini" type="danger" @click="handleAction(row, 'stop')">终止</el-button>
            </template>
            <el-button v-if="finished === 'all'" size="mini" @click="handleAction(row, 'delete')">删除</el-button>
            <el-dropdown @command="versionType => handleAction(row, 'restart', versionType)" style="margin: 0 8px">
              <el-button>
                重新发起<i class="el-icon-arrow-down el-icon--right"></i>
              </el-button>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command='slave'>本次版本</el-dropdown-item>
                <el-dropdown-item command='master'>主版本</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
            <el-button size="mini" type="info" plain @click="handleAction(row, 'diagram')">查看流程图</el-button>
          </template>
        </op-column>
      </template>
    </list-component>
    <el-dialog title="流程图" :visible.sync="bpmnDialogVisible" width="60%" top="15vh">
      <img style="height: 100%; width: 100%;" :src="currentDiagramUrl"/>
    </el-dialog>
  </div>
</template>

<script>
import { ProcessInstance, Process } from '@/api';
import { OpColumn } from '@/components/TableWrap';
import ListComponent from '@/components/pages/components/ListComponent';
import {Clipboard} from "@/components/dialog/highlight/clipboard";

export default {
  name: 'Running',
  props: ['finished'],
  components: {
    OpColumn, ListComponent,
  },
  filters: {
    statusLabel(status) {
      const statusList = {
        APPLYING :'审批中',
        REJECT :'驳回',
        ERROR :'异常',
        END :'办结',
        STOP :'终止',
        DELETED :'已删除'
      }
      return statusList[status] || status;
    }
  },
  data() {
    return {
      data: [],
      dialogVisible: false,
      bpmnDialogVisible: false,
      flowForm: {},
      params: {
        pageNo: 1,
        pageSize: 20,
        finished: false,
        orderDescs: [
          {
            col: 'startTime',
            desc: true,
          },
        ],
      },
      currentDiagramUrl: '',
      searchFields: [
        {
          name: 'id',
          value: '',
          label: '流程实例编号：',
          labelWidth: '140px',
        },
        {
          name: 'name',
          value: '',
          label: '流程实例名：',
          labelWidth: '140px',
        },
        {
          name: 'starterName',
          value: '',
          label: '发起人：',
          labelWidth: '100px',
        },
        {
          name: 'procDefId',
          value: '',
          label: '流程定义ID：',
          labelWidth: '120px',
        },
      ],
    };
  },
  methods: {
    // 加载流程列表
    async loadData(params) {
      const option = Object.assign(this.params, params);
      delete option.total;
      if (this.finished === 'all') {
        option.finished = true;
      }
      const loading = this.__Loading();
      const { status, data } = await this.$request()
        .post(ProcessInstance.pageFindActiveByCriteria, option)
        .finally(() => loading.close());
      if (status) {
        return data;
      }
    },
    async executeAction(action, queryId, text, method = 'get') {
      if (!ProcessInstance[action]) return;
      const loading = this.__Loading( `正在${text}...`);
      const { status, message } = await this.$request()[method](
        ProcessInstance[action].replace('{processInstanceId}', queryId),
      );
      loading.close();
      if (status) {
        this.$refs.listComponent.reload();
        return this.__Success( `${text}成功`);
      }
      return this.__Error(message);
    },
    // col 操作
    handleAction(row, action, versionType) {
      const { id } = row;
      switch (action) {
        case 'stop': // 终止
          this.__WarningConfirm( '终止实例', () => {
            this.executeAction(action, id, '终止', 'post');
          });
          return;
        case 'diagram': // 终止
          this.$request()
            .get(ProcessInstance.trace.replace('{processInstanceId}', id))
            .then((resp) => {
              if (resp.status) {
                this.currentDiagramUrl = resp.data;
                this.bpmnDialogVisible = true;
              }
            });
          return;
        case 'activate': // 激活
        case 'suspend': // 挂起
          this.__WarningConfirm( action !== 'activate' ? '挂起实例' : '激活实例', () => {
            this.executeAction(action, id, action !== 'activate' ? '挂起' : '激活', 'post');
          });
          return;
        case 'delete': // 删除
          this.__WarningConfirm( '删除该流程实例', () => {
            this.executeAction('delete', id, '删除', 'delete');
          });
          break;
        case 'detail': // 详情
          this.$router.push({
            name: 'inst',
            query: {
              instId: id,
              id, // TODO 后续调整兼容操作
            },
          });
          break;
        case 'restart': // 重新发起
        this.processRestart(row, versionType)
          break;
        default:
          console.log('...');
          break;
      }
    },
    processRestart(row, versionType) {
      this.$confirm(`是否重新发起?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(async () => {
        let processDefinitionId = row.processDefinitionId
        const loading = this.$loading()
        const params = {
          id: row.id,
          type: 'PC'
        }
        const { data } = await this.$request()
          .get(ProcessInstance.processInstanceDetail, params);
          this.initFormData(data.data)
          if (versionType == 'master') {
            processDefinitionId = await this.loadMasterVersion(row.modelKey)
          }
        const { status } = await this.$request()
          .post(ProcessInstance.startProcessByDefinition, {
            formData: Base64.encode(JSON.stringify(data.data)),
            processDefinitionId,
            userId: row.startUserId,
            userName: row.starter
          });
        if (status) {
          this.$message.success('重新发起成功')
          this.$refs.listComponent.loadData()
        }
        loading.close();
      });
    },
    // 加载流程定义版本
    async loadMasterVersion(keyword) {
      let id = ''
      const options = {
          keyword,
          pageNo: 1,
          pageSize: 100,
          orderDescs: [
          {
            col: 'DEPLOY_TIME_',
            desc: true,
          },
        ],
      }
      const { data } = await this.$request()
        .post(Process.pageFindByCriteria, options)
        data.records.forEach(item => {
          if (item.versionType == 'MASTER') {
            id = item.id
          }
        })
      return id;
    },
    // 处理初始化data
    initFormData(formData) {
      /**
       * defaultFormData可能会带有id
       * 需要删除id字段
       */
      removeIdKey(formData)
      function removeIdKey(data) {
        if (typeof data === 'object') {
          for (let key in data) {
            if (key === 'id') {
              delete data[key]
            } else if (key.indexOf('sub_dyfo_') > -1 && Array.isArray(data[key])) {
              for (let item of data[key]) {
                removeIdKey(item)
              }
            } else {
              removeIdKey(data[key])
            }
          }
        }
      }
    },
    // 复制
    copyText(text) {
      const _text = Clipboard.copy(text);
      if (_text) this.__Success( '已经复制到剪切板了！');
    }
  },
};
</script>

<style lang="scss" scoped>
// @import '../style'
</style>
