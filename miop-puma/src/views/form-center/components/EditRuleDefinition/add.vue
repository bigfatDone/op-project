<template>
  <el-dialog
    title="规则字段配置"
    :visible.sync="dialogVisible"
    width="40%"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="edit-rule-definition">
      <div class="rule-item">
        <div class="rule-item-label">field_desc：</div>
        <el-input v-model="form.field_desc" style="width: 80%"></el-input>
      </div>
      <div class="rule-item">
        <div class="rule-item-label">table_name：</div>
        <div class="rule-item-value">{{ form.table_name }}</div>
      </div>
      <div class="rule-item">
        <div class="rule-item-label">field_name：</div>
        <div class="rule-item-value">{{ form.field_name }}</div>
      </div>
      <div class="rule-item">
        <div class="rule-item-label">options：</div>
        <div class="rule-item-value">
          <el-tag v-for="(o, i) of form.options" class="mr-1" closable @close="removeOptions(form, i)">{{ o }}</el-tag>
          <span class="cursor-pointer text-lg" @click="addOptions(form)">+</span>
        </div>
      </div>
      <div class="rule-item">
        <div class="rule-item-label">dict_type：</div>
        <el-input v-model="form.dict_type" style="width: 80%"></el-input>
      </div>
      <div class="rule-item" v-if="config.key === 'compare_fields'">
        <div class="rule-item-label">alter_msg：</div>
        <el-input v-model="form.alter_msg" style="width: 80%"></el-input>
      </div>
      <div class="rule-item">
        <div class="rule-item-label">required：</div>
        <el-switch v-model="form.required" @change="changeSwitch"></el-switch>
      </div>
      <div class="rule-item">
        <div class="rule-item-label">mutiple：</div>
        <el-switch v-model="form.mutiple" @change="changeSwitch"></el-switch>
      </div>
      <div class="rule-item">
        <div class="rule-item-label">append：</div>
        <el-input v-model="form.append" style="width: 80%"></el-input>
      </div>
      <div class="rule-item">
        <div class="rule-item-label">ctrl_type：</div>
        <el-input v-model="form.ctrl_type" style="width: 80%"></el-input>
      </div>
    </div>
    <div slot="footer" class="edit-rule-definition-footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import AddOption from '../AddOptions'
export default {
  props: {
    item: {
      type: Object,
      default: () => {},
    },
    config: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      dialogVisible: true,
      form: {},
    }
  },
  created() {
    this.form = JSON.parse(JSON.stringify(this.item))
  },
  methods: {
    addOptions(item) {
      if (!item.options) {
        this.$set(item, 'options', [])
      }
      AddOption().then((form) => {
        const val = form.option.split(',')
        item.options.push(...val)
      })
    },
    removeOptions(item, i) {
      item.options.splice(i, 1)
    },
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$emit('returnValue', this.form)
      this.handleClose()
    },
    changeSwitch() {
      this.$forceUpdate()
    },
  },
}
</script>

<style lang="scss" scoped>
.edit-rule-definition {
  padding: 8px 20px;
  .rule-item {
    display: flex;
    padding: 3px 10px;
    .rule-item-label {
      width: 120px;
      text-align: right;
      height: 28px;
      line-height: 28px;
      padding-right: 10px;
    }
    .rule-item-value {
      line-height: 25px;
      padding-right: 10px;
    }
  }
}
.edit-rule-definition-footer {
  display: flex;
  justify-content: center;
}
</style>
