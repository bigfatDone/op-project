<template>
  <el-dialog
    :title="flowForm.id ? '编辑流程模型' : '新增流程模型'"
    :visible.sync="addDialogVisible"
    width="480px"
    top="30vh"
    append-to-body
    :close-on-click-modal="false"
  >
    <div style="padding: 0 20px">
      <el-form :model="flowForm" ref="flowForm" label-width="100px">
        <el-form-item label="流程名称：">
          <el-input v-model="flowForm.name" />
        </el-form-item>
        <el-form-item label="识别编码：">
          <el-input v-model="flowForm.modelKey" :disabled="usingPY" @input="inputModelKey">
            <el-button slot="append" plain v-if="usingPY && !flowForm.id" @click="typingBySelf">手动输入</el-button>
          </el-input>
        </el-form-item>
        <el-form-item label="所属应用：">
          <el-select
            v-model="flowForm.tenantId"
            @change="onAppCode"
            filterable
            placeholder="请选择应用码"
            :disabled="!!flowForm.id"
          >
            <el-option
              v-for="item in appList"
              :key="item.appCode"
              :label="`${item.appName}（${item.appCode}）`"
              :value="item.appCode"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="分类：">
          <el-select
            v-model="flowForm.category"
            @change="onTag"
            :disabled="!!flowForm.id"
            filterable
            placeholder="请选择分类"
          >
            <el-option v-for="item in currentTags" :key="item.code" :label="item.name" :value="item.code"> </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="流程描述：">
          <el-input
            v-model="flowForm.description"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 6 }"
            size="medium"
          />
        </el-form-item>
      </el-form>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button
        type="primary"
        @click="createOrModifyModel"
        element-loading-text="拼命保存中"
        v-loading.fullscreen.lock="fullscreenLoading"
        >{{ flowForm.id ? '保存修改' : '确 定' }}</el-button
      >
      <el-button @click="addDialogVisible = false">取 消</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { ModelInfo, Tag } from '@/api';
import Pinyin from 'pinyin';

export default {
  name: 'AddFlowDialog',
  props: {},
  data() {
    return {
      flowForm: {
        tagId: '',
        modelKey: '',
        tagName: '',
      },
      usingPY: false,
      addDialogVisible: false,
      fullscreenLoading: false,
      currentTags: [],
      appList: [],
    };
  },
  watch: {
    'flowForm.name': {
      deep: true,
      handler(val) {
        if (this.flowForm.id) return;
        if (!val) {
          this.flowForm.modelKey = '';
        }
        this.toPinYin(val);
      },
    },
  },
  methods: {
    // modelKey 仅支持字母数字下划线组合
    checkForModelKey(val) {
      const re = /^[A-Za-z0-9-\_]+$/;
      if (val && !re.test(val)) {
        this.__Error('识别编码仅支持字母数字下划线组合！');
      }
      return re.test(val);
    },
    // 新增流程
    async getAppListAll() {
      // 默认从根节点缓存获取应用列表
      if (this.$root && this.$root.$data && this.$root.$data.treeData) {
        this.appList = this.$root.$data.treeData[0].children;
        return;
      }
      if (this.appList && this.appList.length) return;
      const { status, data } = await this.$request().post(Tag.listBySystemPlatformQry, {
        systemPlatform: 'miop-workflow',
      });
      if (status) {
        this.appList = data || [];
      }
    },
    // 新增 or 更新 流程
    async createOrModifyModel() {
      const option = {
        id: this.flowForm.id,
        tenantId: this.flowForm.tenantId,
        name: this.flowForm.name,
        modelKey: this.flowForm.modelKey,
        category: this.flowForm.category,
        description: this.flowForm.description,
      };
      const { status, message } = await this.$request().post(
        this.flowForm.id ? ModelInfo.modify : ModelInfo.create,
        option,
      );
      if (!status) return this.__Error(message);
      this.$emit('on-flow-update', this.flowForm.id ? '' : 'add');
      this.addDialogVisible = false;
    },
    async show(item) {
      if (!item) return this.__Error('数据异常！');
      this.flowForm = JSON.parse(JSON.stringify(item));
      if (this.flowForm.id) {
        this.usingPY = true;
      }
      const loading = this.$loading();
      await this.getAppListAll();
      loading.close();
      // 编辑状态下编辑回填分类
      if (item.appCode) {
        const currentApp = this.appList.find((app) => app.appCode === item.appCode);
        currentApp && currentApp.children.length && (this.currentTags = currentApp.children || []);
      }
      this.addDialogVisible = true;
    },
    // 监听选中应用
    onAppCode(appCode) {
      const currentApp = this.appList.find((item) => appCode === item.appCode);
      this.currentTags = currentApp.children || [];
    },
    // 监听分类选择
    onTag(tagId) {
      if (!tagId || !this.currentTags) return;
      const currentTag = this.currentTags.find((item) => tagId === item.id);
      if (!currentTag) return;
      this.flowForm.tagName = currentTag.name;
    },
    toPinYin(str) {
      const py = Pinyin(str, {
        style: Pinyin.STYLE_FIRST_LETTER, // 设置拼音风格
        heteronym: true,
      });
      if (Array.isArray(py)) {
        const pyStr = py.flat().join('');
        const isFix = this.checkForModelKey(pyStr);
        if (!isFix) return;
        this.usingPY = !!pyStr;
        if (!pyStr) return;
        this.flowForm.modelKey = pyStr.toUpperCase();
      }
    },
    typingBySelf() {
      this.usingPY = false;
      this.flowForm.modelKey = '';
    },
    inputModelKey(modelKey) {
      if (modelKey && !this.checkForModelKey(modelKey)) {
        return;
      }
      this.flowForm.modelKey = modelKey;
      this.$forceUpdate();
    },
  },
  mounted() {
    document.addEventListener('keydown', (e) => {
      if (e.keyCode === 83 && (navigator.platform.match('Mac') ? e.metaKey : e.ctrlKey)) {
        e.preventDefault();
        alert('saved');
      }
    });
  },
};
</script>

<style scoped></style>
