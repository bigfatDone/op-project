<template>
  <div class="op-selector-dialog">
    <field-pannel
      :list="selectors"
      :disabled="disabled"
      closable
      :config="{
        label: 'name',
        value: checkedStatusKey
      }"
      @close="handleRemove"
      @open="showDialog"
    ></field-pannel>
    <el-dialog
      :title="title"
      :visible.sync="dialogVisible"
      :width="width"
      :height="height"
      class="op-selector-dialog"
      top="6vh"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="appendToBody"
    >
      <el-row>
        <el-col v-show="hasSlot" :span="5" :xs="8" class="left-aside">
          <div style="height: 552px; width: 100%; overflow-y: auto">
            <slot name="modal"></slot>
          </div>
        </el-col>
        <el-col :span="19" :xs="16">
          <CommonSelector
            ref="opSelector"
            v-model="selectors"
            :loading="loading"
            :data="data"
            :pagination="pagination"
            :table-columns="tableColumns"
            :quick-search-props="quickSearchProps"
            :single="single"
            :checked-status-key="checkedStatusKey"
            :search-placeholder="placeholder"
            :name-config="nameConfig"
            @load="load"
            @reset="reset"
          >
            <template #rightAction="{ params }">
              <slot name="rightAction" :params="params"></slot>
            </template>
            <template #search>
              <slot name="search"></slot>
            </template>
            <template #empty="{ params }">
              <slot :params="params" name="empty"></slot>
            </template>
          </CommonSelector>
        </el-col>
      </el-row>

      <span slot="footer" class="dialog-footer">
        <el-button type="primary" size="small" @click="handleDialogSure">确 定</el-button>
        <el-button size="small" @click="handleDialogCancel">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import FieldPannel from '@/components/common/FieldPannel/index.vue'
import CommonSelector from './OpSelector.vue'
import { defineComponent, toRefs, ref, onMounted, watch, computed } from 'vue-demi'
import { proxyGetCurrentInstance } from '@/helper/getCurrentInstance'
import { arrayEquals } from '@/helper/utils'
import { useVForm } from '@/hooks/useVForm'
import useVModel from '@/hooks/useVModel'
export default defineComponent({
  name: 'SelectorDialog',
  components: { CommonSelector, FieldPannel },
  props: {
    loading: Boolean,
    value: String,
    title: String,
    placeholder: String,
    disabled: {
      type: Boolean,
      default: false
    },
    single: {
      type: Boolean,
      default: false
    },
    data: {
      type: Array,
      default: () => []
    },
    width: {
      type: [String, Number],
      default: '60%'
    },
    height: {
      type: [String, Number],
      default: '60vh'
    },
    config: Object,
    tableColumns: {
      type: Array,
      default: () => {
        return []
      }
    },
    pagination: {
      type: Object,
      default: () => {
        return {
          pageNo: 1,
          pageSize: 50,
          total: 0
        }
      }
    },
    checkedStatusKey: {
      type: String,
      default: 'id'
    },
    quickSearchProps: {
      type: String,
      required: true
    },
    appendToBody: {
      type: Boolean,
      default: false
    },
    nameConfig: Array
  },
  setup(props, { emit }) {
    const opSelector = ref(null)
    const dialogVisible = ref(false)
    const selectors = ref([])
    const { config, value } = toRefs(props)

    // slot相关
    const hasSlot = computed(() => {
      const { slots } = proxyGetCurrentInstance()
      const keys = Object.keys(slots)
      return slots && keys.length > 0 && keys.includes('modal')
    })

    const { getArrayValFromVForm, setValToVForm } = useVForm(config)
    const initValue = () => {
      // 这里要判断，config必须至少有一个key
      if (Object.keys(config.value).length > 0) {
        const _list = getArrayValFromVForm(value.value, props.nameConfig)
        if (!arrayEquals(_list, selectors.value)) {
          selectors.value = _list
        }
      }
    }
    const [internalValue, setInnerValue] = useVModel(value, '', () => {}, 'onChange')

    onMounted(() => {
      initValue()
    })

    watch(
      () => selectors.value,
      (nval) => {
        const names = nval.map((i) => i.name).join(',')
        setInnerValue(names, nval)
        setValToVForm(nval)
      }
    )
    watch(value, (val, oval) => {
      if (!oval && val) {
        initValue()
      }
    })

    // 处理如果Config是异步进来的，需要重新处理值
    watch(config, (c) => {
      initValue()
    })

    const showDialog = async () => {
      if (props.disabled) {
        return
      }
      dialogVisible.value = true
      initValue()
      setTimeout(() => {
        opSelector.value.onShow()
      }, 16)
    }

    const handleClose = (done) => {
      opSelector.value.onHide()
      done && done()
    }

    const handleDialogSure = () => {
      dialogVisible.value = false
      opSelector.value.onHide(true)
      emit('onConfirm', selectors.value)
    }

    const handleDialogCancel = () => {
      dialogVisible.value = false
      opSelector.value.onHide()
    }

    const handleRemove = (item) => {
      const removeItem = selectors.value.find((x) => x[props.checkedStatusKey] === item[props.checkedStatusKey])
      selectors.value.remove(removeItem)
      emit('onConfirm', selectors.value)
    }

    const load = (param, cb) => {
      emit('load', param, cb)
    }
    const reset = (params) => {
      emit('reset', params)
    }
    return {
      selectors,
      dialogVisible,
      opSelector,
      hasSlot,

      showDialog,
      handleClose,
      handleDialogSure,
      handleDialogCancel,
      handleRemove,
      load,
      reset
    }
  }
})
</script>
<style lang="postcss" scoped>
.op-selector-dialog {
  ::v-deep .el-dialog__body {
    padding-bottom: 0;
  }
}
.left-aside {
  overflow: hidden;
  border-bottom: 1px solid rgb(238, 238, 238);
  border-left: 1px solid rgb(238, 238, 238);
  border-top: 1px solid rgb(238, 238, 238);
}
.op-selector-dialog {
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
