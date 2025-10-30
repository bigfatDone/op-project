<template>
  <div class="puma-flow-selector">
    <div
      style="width: 100%; min-width:180px;"
      class="el-select"
      @click="showDialog"
      v-if="!isDialog"
    >
      <div
        ref="tagSpans"
        style="width: calc(100% - 25px);"
        :class="{
          'el-select__tags_readonly': !inputWriteable,
          'el-select__tags': inputWriteable
        }"
      >
        <span>
          <span
            class="el-tag el-tag--info el-tag--small"
            @click.stop
            v-for="(item, index) in selectors"
            :key="index"
          >
            <span class="el-select__tags-text">{{ item.name }}</span>
            <i
              v-if="inputWriteable"
              class="el-tag__close el-icon-close"
              @click="handleRemove(item)"
            ></i>
          </span>
        </span>
      </div>
      <div v-if="inputWriteable" class="el-input el-input--suffix">
        <input
          ref="inputEl"
          type="text"
          readonly="readonly"
          v-model="value"
          :name="inputName"
          autocomplete="off"
          class="el-input__inner"
          :placeholder="placeholder"
          :style="{ height: inputSuffixHeight + 'px' }"
        />
        <span class="el-input__suffix">
          <span class="el-input__suffix-inner">
            <i
              class="el-input__icon icon-department"
              :style="{
                fontSize: '17px',
                lineHeight: inputSuffixHeight + 'px'
              }"
            ></i>
          </span>
        </span>
      </div>
    </div>
    <op-field-tail :fieldName="inputName" :inputValue="value" v-if="!isDialog" />
    <el-dialog
      title="选择流程"
      :visible.sync="dialogVisible"
      width="65%"
      height="60vh"
      top="6vh"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="appendToBody"
    >
      <el-container style="height: 74vh;">
        <op-aside-tree
            @node-click="handleNodeClick"
            :default-expanded-keys="[0]"
            @check="check"
            v-if="isCategory"
        />
        <el-main>
          <op-selector
              ref="selector"
              @load="load"
              :data="data"
              :pagination="pagination"
              :table-columns="tableColumns"
              :select-label="selectLabel"
              :quick-search-props="quickSearchProps"
              :single="single"
              search-placeholder="请输入流程名称"
              v-model="selectors"
          />
        </el-main>
      </el-container>

      <span slot="footer" class="dialog-footer">
        <el-button type="primary" size="small" @click="handleDialogSure">确 定</el-button>
        <el-button size="small" @click="handleDialogCancel">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import utils from '../../helper/utils';
import OpSelector from '../common/Selector';
import OpFieldTail from '../common/OpFieldTail';
import OpAsideTree from '../common/OpAsideTree';

export default {
  name: 'puma-flow-selector',
  props: {
    demensions: {
      type: Array,
      default: () => [],
    },
    orgs: {
      type: Array,
      default: () => [],
    },
    loadOrgTree: {
      type: Function,
    },
    roles: {
      type: Array,
      default: () => [],
    },
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: {
      type: String,
      default: '请输入内容',
    },
    permission: {
      type: String,
      default: 'w',
      validator(value) {
        return ['b', 'w', 'r', 'n'].indexOf(value) !== -1;
      },
    },
    single: {
      type: Boolean,
      default: false,
    },
    isDialog: {
      type: Boolean,
      default: false,
    },
    isCategory: {
      type: Boolean,
      default: false,
    },
    roleTreeSupportFilter: {
      type: Boolean,
      default: false,
    },
    config: Object,
    data: {
      type: Array,
      default: () => [],
    },
    tableColumns: {
      type: Array,
      default: () => [],
    },
    pagination: {
      type: Object,
      default: () => ({
        pageNo: 1,
        pageSize: 50,
        total: 0,
      }),
    },
    selectLabel: {
      type: String,
      default: 'name',
    },
    defaultDemension: {
      type: [String, Number],
      default: '',
    },
    quickSearchProps: {
      type: String,
      required: true,
    },
    nodeKey: {
      type: String,
      default: 'id',
    },
    appendToBody: {
      type: Boolean,
      default: false,
    },
  },
  components: { OpSelector, OpFieldTail, OpAsideTree },
  data() {
    return {
      inputName: null,
      inputSuffixHeight: 30,
      defaultExpandedKeys: ['-1'],
      selectors: [],
      dialogVisible: false,
      currentDemension: null,
      activeName: 'org',
    };
  },
  computed: {
    inputWriteable() {
      return utils.getWriteable(this.permission);
    },
    inputValidate() {
      return utils.addRequiredOrNot(this.permission, this.validate, this);
    },
  },
  watch: {
    // 当所选择的数据发生变化时，同步到v-model中
    selectors(newVal) {
      const ary = [];
      const idAry = [];
      const nameAry = [];
      const mobileAry = [];
      const emailAry = [];
      const accountAry = [];
      if (newVal && newVal.constructor === Array && newVal.length > 0) {
        newVal.forEach((m) => {
          ary.push(m.name);
          if (utils.hasOwnPropertyCall(m, 'id')) {
            idAry.push(m.id);
          }
          if (utils.hasOwnPropertyCall(m, 'name')) {
            nameAry.push(m.name);
          }
          if (utils.hasOwnPropertyCall(m, 'modelKey')) {
            mobileAry.push(m.modelKey);
          }
        });
      }
      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (utils.hasOwnPropertyCall(this.config, 'id')) {
          utils.setValueByConfigKey(this, this.config, 'id', idAry.join(','));
        }
        // 配置了name的绑定关系，则回填到指定的属性上
        if (utils.hasOwnPropertyCall(this.config, 'name')) {
          utils.setValueByConfigKey(this, this.config, 'name', nameAry.join(','));
        }
        // 配置了account的绑定关系，则回填到指定的属性上
        if (utils.hasOwnPropertyCall(this.config, 'modelKey')) {
          utils.setValueByConfigKey(this, this.config, 'modelKey', accountAry.join(','));
        }
      }
      // 通过valueChange事件发布值变更消息
      setTimeout(() => {
        this.$emit('valueChange', ary.join(','));
        this.calacInputSuffixHeight();
        if (this.$refs.inputEl) {
          this.$refs.inputEl.focus();
          this.$refs.inputEl.blur();
        }
      }, 10);
    },
    value(newVal) {
      // 父级传递进来的value发生变更时，需要同步到当前所选数据中
      this.valueInit();
    },
    defaultDemension(newVal, oldVal) {
      if (newVal && newVal != oldVal) {
        this.currentDemension = newVal;
        this.changeDemension();
      }
    },
  },
  mounted() {
    // 组件第一次挂载时，同步value到当前所选数据中
    this.valueInit();
  },
  created() {
    this.inputName = this.name ? this.name : utils.getName();
    this.$validator = this.$root.$validator;
  },
  methods: {
    // 左侧分类选中监听
    handleNodeClick(node) {
      this.$emit('loadAppData', node);
    },
    check(data, checkObj) {
      this.selectTypeIds = checkObj.checkedKeys.join(',');
      // this.$refs.listWrap.load()
    },
    // 同步value到当前所选数据中
    valueInit() {
      const tmpAry = [];
      if (this.value) {
        let idAry = [];
        let accountAry = [];
        let nameAry = [];
        const mobileAry = [];
        const emailAry = [];
        if (this.config) {
          // 配置了id绑定关系，则获取id的值
          if (utils.hasOwnPropertyCall(this.config, 'id')) {
            const idVal = utils.getValueByConfigKey(this, this.config, 'id');
            if (idVal) {
              idAry = idVal.split(',').trim();
            }
          }
          // 配置了name绑定关系，则获取name的值
          if (utils.hasOwnPropertyCall(this.config, 'name')) {
            const nameVal = utils.getValueByConfigKey(this, this.config, 'name');
            if (nameVal) {
              nameAry = nameVal.split(',').trim();
            }
          }

          // 配置了modelKey绑定关系，则获取modelKey的值
          if (utils.hasOwnPropertyCall(this.config, 'modelKey')) {
            const accountVal = utils.getValueByConfigKey(this, this.config, 'modelKey');
            if (accountVal) {
              accountAry = accountVal.split(',').trim();
            }
          }
        }
        // 将name、id、code从逗号分割的字符串解析为json对象格式的数组
        const valAry = this.value.split(',').trim();
        valAry.forEach((m, index) => {
          const item = { name: m };
          if (idAry.length > index) {
            item.id = idAry[index];
          }
          if (accountAry.length > index) {
            item.modelKey = accountAry[index];
          }
          if (nameAry.length > index) {
            item.name = nameAry[index];
          }
          tmpAry.push(item);
        });
      }
      // 对数组做深度对比，如果值不完全相等，则进行赋值操作
      if (!utils.arrayEquals(tmpAry, this.selectors)) {
        this.selectors = tmpAry;
      }
    },
    showDialog(flowList) {
      if (flowList) {
        this.selectors = Array.prototype.slice.call(flowList);
      }
      if (!this.inputWriteable) {
        return;
      }
      this.dialogVisible = true;
      setTimeout(() => {
        this.$refs.selector.onShow();
      });
    },
    handleClose(done) {
      this.$refs.selector.onHide();
      done && done();
    },
    handleDialogSure() {
      this.dialogVisible = false;
      this.$refs.selector.onHide(true);
      this.$emit('onConfirm', this.selectors);
    },
    handleDialogCancel() {
      this.dialogVisible = false;
      this.$refs.selector.onHide();
    },
    handleRemove(item) {
      this.selectors.remove(item);
    },
    clear() {
      this.selectors = [];
    },
    // 更新当前输入框的高度来适配已选数据的高度
    calacInputSuffixHeight() {
      if (!this.$refs.tagSpans) return;
      if (this.$refs.tagSpans.offsetHeight) {
        this.inputSuffixHeight = this.$refs.tagSpans.offsetHeight + 5;
      } else {
        this.inputSuffixHeight = 30;
      }
    },
    load(param, cb) {
      this.$emit('load', param, cb);
    },
  },
};
</script>
<style lang="scss" scoped>
.puma-flow-selector {
  display: block;
}

.el-select__tags {
  background: #fff;
  margin-left: 1px;
}

.el-select__tags_readonly {
  position: relative;
  top: 50%;
}

.el-input__inner[aria-invalid='true'] {
  border-color: #f56c6c;
}

>>> .el-main {
  padding-top: 0;
  padding-bottom: 0;
}

>>> .el-scrollbar__wrap {
  overflow-x: hidden;
}

>>> .el-collapse-item__wrap {
  height: calc(100% - 500px);
}
</style>
