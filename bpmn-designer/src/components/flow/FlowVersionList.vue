<template>
  <div style="height:calc(100% - 20px);margin:10px;">
    <el-table
      @load="loadData"
      :data="versionList"
      :selectable="false"
      :pageResult="pageResult"
      :nopagination="false"
      :show-export="false"
      :show-custom-column="false"
      ref="htTable"
      height="83vh"
      border
    >
      <el-table-column type="index" width="50" align="center" label="序号" />
      <el-table-column prop="name" align="center" :show-overflow-tooltip="true" label="流程名称">
        <template v-slot="{ row }">
          <el-link type="primary" @click="toDefDesign(row)" title="编辑流程">{{
            row.name
          }}</el-link>
        </template>
      </el-table-column>
      <el-table-column
        prop="tenantId"
        align="center"
        :show-overflow-tooltip="true"
        width="120"
        label="所属应用"
      />
      <el-table-column prop="modelKey" width="200" align="center" label="关键字" />
      <el-table-column prop="version" width="80" align="center" label="版本号" />
      <el-table-column prop="versionType" label="是否主版本" width="150" align="center">
        <template v-slot="{ row }">
          <el-tag type="success" v-if="row.versionType == 'MASTER'">主版本</el-tag>
          <el-tag type="info" v-else>非主版本</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="lastUpdator" width="120" align="center" label="最后操作人" />
      <el-table-column prop="lastUpdateDt" width="160" align="center" label="修改时间">
        <template v-slot="{ row }">{{ row.lastUpdateDt | dateFormat }}</template>
      </el-table-column>
      <el-table-column width="160" label="操作" align="center">
        <template v-slot="{ row }">
          <el-button
            size="mini"
            type="primary"
            plain
            v-if="row.versionType !== 'MASTER'"
            @click="switchMainVersion(row.id)"
            >设为主版本</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <div style="height: 80px; display: flex; align-items: center;justify-content: flex-end;">
      <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pageResult.pageNo"
          :page-sizes="[18, 50, 100]"
          :page-size="pageResult.pageSize"
          layout="total, sizes, prev, pager, next"
          :total="pageResult.total">
      </el-pagination>
    </div>
    <el-dialog
      title="版本明细"
      :visible.sync="dialogDetailVisible"
      append-to-body
      :before-close="close"
      class="urgent-text"
      :close-on-click-modal="false"
    >
      <el-form :model="data" data-vv-scope="settingSave">
        <table class="form-table" cellspacing="0" cellpadding="0" border="0">
          <tbody>
            <tr>
              <th width="160px">流程名称:</th>
              <td>{{ data.name }}</td>
              <th width="160px">流程业务主键:</th>
              <td>{{ data.defKey }}</td>
            </tr>
            <tr>
              <th width="160px">流程描述:</th>
              <td>{{ data.desc }}</td>
              <th width="160px">创建时间:</th>
              <td>{{ data.createTime | dateformat('YYYY-MM-DD HH:mm:ss') }}</td>
            </tr>
            <tr>
              <th width="160px">流程状态:</th>
              <td>
                <span v-if="data.status == 'draft'">草稿</span>
                <span v-if="data.status == 'deploy'">发布</span>
                <span v-if="data.status == 'forbidden'">禁用</span>
                <span v-if="data.status == 'forbidden_instance'">禁止实例</span>
              </td>
              <th width="160px">更新时间:</th>
              <td>{{ data.updateTime | dateformat('YYYY-MM-DD HH:mm:ss') }}</td>
            </tr>
            <tr>
              <th width="160px">版本 - 是否主版本:</th>
              <td>
                <span v-if="data.isMain == 'Y'">是</span>
                <span v-if="data.isMain == 'N'">否</span>
              </td>
              <th width="160px">测试状态:</th>
              <td>
                <span v-if="data.testStatus == 'run'">正式</span>
                <span v-if="data.testStatus == 'test'">测试</span>
              </td>
            </tr>
            <tr>
              <th width="160px">版本 - 当前版本号:</th>
              <td>{{ data.version }}</td>
              <th width="160px">版本 - 主版本流程ID:</th>
              <td>{{ data.mainDefId }}</td>
            </tr>
            <tr>
              <th width="160px">版本 - 变更理由:</th>
              <td>{{ data.reason }}</td>
              <th width="160px">流程定义ID:</th>
              <td>{{ data.defId }}</td>
            </tr>
          </tbody>
        </table>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { ModelInfo } from '@/api';
import { modelStatus, modelStatusInfoType } from '@/filters/filter';

export default {
  name: 'FlowVersionList',
  props: {
    modelKey: {
      type: String,
      required: true,
    },
  },
  filters: {
    modelStatus,
    modelStatusInfoType,
  },
  data() {
    return {
      data: {}, // 版本明细信息
      dialogDetailVisible: false, // 是否显版本明细
      versionList: [], // 列表数据
      pageResult: {
        pageNo: 1,
        pageSize: 18,
        total: 0,
      },
    };
  },
  methods: {
    // toDefDesign
    toDefDesign(row) {
      this.$emit('on-switch', row);
    },
    // 设为主版本
    switchMainVersion(modelId) {
      this.__WarningConfirm( '切换主版本', async () => {
        const loading = this.__Loading();
        const { status, message } = await this.$request()
          .post(ModelInfo.switch.replace('{modelId}', modelId))
          .finally(() => loading.close());
        if (status) {
          this.__Success( message);
          return this.loadData(); // 重新加载列表数据
        }
        this.__Error(message);
      }, { customClass: 'bpmn__warning-confirm' });
    },
    // 删除版本管理
    remove(id) {
      this.__WarningConfirm( '删除版本', async () => {
        this.$refs.htTable.load();
      });
    },
    // 关闭侧边栏
    close() {
      this.dialogDetailVisible = false;
    },
    // 页面加载显示数据
    async loadData() {
      const loading = this.__Loading();
      const url = ModelInfo.pageFindByModelKeyCriteria.replace('{modelKey}', this.modelKey);
      const { data } = await this.$request()
        .post(url, {
          pageNo: this.pageResult.pageNo,
          pageSize: this.pageResult.pageSize,
        })
        .finally(() => loading.close());
      this.versionList = data.records;
      this.$emit('load', this.versionList);
      this.pageResult.total = data.total;
    },
    handleSizeChange(size) {
      this.pageResult.pageSize = size;
      this.loadData();
    },
    handleCurrentChange(pageNo) {
      this.pageResult.pageNo = pageNo;
      this.loadData();
    },
  },
  mounted() {
    this.loadData(this.modelKey);
  },
};
</script>
<style lang="scss">
.bpmn__warning-confirm{
  z-index: 99999;
}
</style>
<style lang="scss" scoped>
.el-main {
  padding-top: 0px;
}
.urgent-text .inputs {
  width: 100%;
}
</style>
