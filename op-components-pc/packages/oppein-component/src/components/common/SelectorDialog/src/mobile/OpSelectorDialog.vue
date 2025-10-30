<template>
  <div class="op-selector-dialog">
    <div v-if="!isDialog" style="width: 100%; min-width: 180px" class="el-select">
      <field-pannel
        v-if="!isDialog"
        :list="selectors"
        :disabled="disabled"
        closable
        :config="{
          label: 'name',
          value: 'id'
        }"
        @close="handleRemove"
        @open="showDialog"
      ></field-pannel>
    </div>
    <van-popup v-model="dialogVisible" position="bottom">
      <CommonSelector
        ref="selector"
        v-model="selectors"
        :data.sync="data"
        :pagination="pagination"
        :title="currentTitle"
        :right-text="rightText"
        :loading="loading"
        style="width: 100%; height: 100vh"
        :single="single"
        @load="$emit('load', $event)"
        @before-leave="handleClose"
        @confirm="dialogVisible = false"
        @click-left="dialogVisible = false"
        @click-right="$emit('click-right')"
      />
    </van-popup>
    <slot name="modal"></slot>
  </div>
</template>
<script>
import FieldPannel from '@/components/common/FieldPannel/index.vue'
import CommonSelector from './OpSelector.vue'
import { defineComponent, toRefs, ref, onMounted, watch } from 'vue-demi'
import { arrayEquals } from '@/helper/utils'
import { useVForm } from '@/hooks/useVForm'
import useVModel from '@/hooks/useVModel'
export default defineComponent({
  name: 'SelectorDialog',
  components: {
    CommonSelector,
    FieldPannel
  },
  props: {
    loading: Boolean,
    value: String,
    title: String,
    rightText: String,
    disabled: {
      type: Boolean,
      default: false
    },
    single: {
      type: Boolean,
      default: false
    },
    isDialog: {
      type: Boolean,
      default: false
    },
    config: Object,
    data: {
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
    }
  },
  setup(props) {
    const { config, value } = toRefs(props)
    const selectors = ref([])
    const popupTitle = ref('')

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
      popupTitle.value = props.title
    })

    return {
      selectors,
      popupTitle
    }
  },
  data() {
    return {
      inputSuffixHeight: 30,
      defaultExpandedKeys: ['-1'],
      dialogVisible: false,
      currentDemension: null,
      activeName: 'org'
    }
  },
  computed: {
    currentTitle: {
      get: function () {
        return this.popupTitle
      },
      set: function (val) {
        this.popupTitle = val
      }
    }
  },
  methods: {
    showDialog() {
      if (this.disabled) {
        return
      }
      this.dialogVisible = true
      setTimeout(() => {
        this.$refs.selector.onShow()
      })
    },
    handleClose(done) {
      this.$refs.selector.onHide()
      done && done()
    },
    handleRemove(item) {
      this.selectors.remove(item)
      this.$emit('onConfirm', this.selectors)
    },
    clear() {
      this.selectors = []
    },
    // 更新当前输入框的高度来适配已选数据的高度
    calcInputSuffixHeight() {
      if (!this.$refs.tagSpans) return
      if (this.$refs.tagSpans.offsetHeight) {
        this.inputSuffixHeight = this.$refs.tagSpans.offsetHeight + 5
      } else {
        this.inputSuffixHeight = 30
      }
    }
  }
})
</script>
<style lang="postcss" scoped>
.left-aside {
  overflow: hidden;
  border-bottom: 1px solid rgb(238, 238, 238);
  border-left: 1px solid rgb(238, 238, 238);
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
