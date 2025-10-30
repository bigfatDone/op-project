<script>
export default {
  props: {
    data: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    },
    bottomOffset: {
      type: Number,
      default: 60
    },
    /**
     * 当前table所在的界面出现dom重排后，是否重新计算高度，所传的值是异步响应时间
     * eg: updateToFix: 300，将会在300ms后重新计算高度
     */
    updateToFix: {
      type: Number,
      default: 0
    },
    maxHeight: {
      type: Number,
      maxHeight: 0
    }
  },
  data() {
    return {};
  },
  directives: {
    // 表单指令，会在表单的vue实例上添加一个map，用以存放数学运算的表达式
    form: {
      bind: function (el, binding, vnode) {
        const inst = vnode.context;
        // eslint-disable-next-line no-prototype-builtins
        if (inst && !inst.hasOwnProperty('watchMap')) {
          inst['watchMap'] = new Map();
        }
      }
    }
  },
  render(h) {
    const defaultOptions = {
      elementLoadingText: '拼命加载中',
      elementLoadingSpinner: 'el-icon-loading',
      border: true,
      stripe: true,
      // 后续要增加初始化的时候配置size
      size: 'medium',
      data: this.data,
      highlightCurrentRow: true,
      headerRowClassName: 'table-header',
      headerCellClassName: 'table-header-cell',
      rowClassName: 'column-row',
      cellClassName: 'column-cell'
    };
    const attrObj = {
      ref: 'myTable',
      props: {
        ...Object.assign({}, defaultOptions, this.$attrs)
      },
      on: {
        ...this.$listeners
      },
      directives: [
        {
          name: 'loading',
          value: this.loading
        }
      ]
    };
    if (this.maxHeight) {
      attrObj.props.maxHeight = this.maxHeight;
      attrObj.props.heigth = this.maxHeight;
    } else {
      attrObj.props.height = '550px';
      const bindingValue = {
        name: 'el-height-adaptive-table',
        value: {
          bottomOffset: this.bottomOffset
        }
      };
      if (this.updateToFix) {
        bindingValue.value.updateToFix = this.updateToFix;
      }
      attrObj.directives.push(bindingValue);
    }
    return h('el-table', attrObj, this.$slots.default);
  }
};
</script>
<style lang="postcss">
.table-header {
  @apply text-gray-700;
  & &-cell {
    @apply py-1 bg-gray-50 font-bold;
  }
}
.column-row .column-cell {
  @apply font-medium py-1 cursor-pointer;
}
.column-row .column-cell .cell {
  @apply whitespace-nowrap;
}
</style>
