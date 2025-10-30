<script>
import { dateFormat } from '@/helper/date';
// TODO: 拓展filter
export default {
  props: {
    /**
     *  column内容渲染函数
     *  @param h createElement方法
     *  @param props  同el-column的作用域插槽props
     */
    template: {
      type: [Function, null],
      default: null
    },
    /**
     *  toolTip自定义内容渲染函数
     *  @param h createElement方法
     *  @param props  同el-column的作用域插槽props
     */
    tooltipTemplate: {
      type: [Function, null],
      default: null
    },
    toolTipPlacement: {
      type: [Function, null],
      default: null
    },
    showTooltip: {
      type: Boolean,
      default: false
    },
    edit: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      index: -1,
      modifyVal: ''
    };
  },
  computed: {
    expandRender({ template }) {
      return template || '';
    }
  },
  render(h) {
    const controlType = ['index', 'selection'];
    // el-table vnode对象配置
    const tableObj = {
      props: {
        ...Object.assign({}, { align: 'center' }, this.$attrs)
      },
      on: {
        ...this.$listeners
      }
    };

    // 默认开启el-table-column的showOverflowTooltip
    if (!this.showTooltip) {
      tableObj.props.showOverflowTooltip = true;
    }

    // index和selection类型不进行插槽处理
    if (!controlType.includes(this.$attrs.type)) {
      tableObj.scopedSlots = {
        default: columnProps => {
          let text = '';
          const currentKey = this.$attrs.prop;
          const originText = columnProps.row[currentKey];
          const isStringText = typeof originText === 'string';
          // column点击事件
          const handleClick = val => {
            return () => {
              if (val.$index === columnProps.$index && this.edit) {
                this.modifyVal = originText;
                this.index = val.$index;
              }
              this.$emit('columnClick', {
                scope: val,
                key: currentKey
              });
            };
          };
          // columnText修改时间
          const handleChangeText = () => {
            if (this.modifyVal !== originText) {
              this.$emit('textChange', {
                scope: columnProps,
                key: currentKey,
                val: this.modifyVal
              });
            }
            this.index = -1;
            this.modifyVal = '';
          };

          // 处理时间戳类型的数据
          if (this.$attrs.type === 'date') {
            text = dateFormat(originText);
          } else {
            text = originText;
          }
          /**
           * vnode渲染优先级
           * TODO: type === radio 逻辑
           * 1、edit为true且值是string时，渲染input输入框
           * 2、渲染showToolTip = true的情况
           * 3、渲染默认插槽
           * 4、渲染默认文本值
           */
          if (this.edit && isStringText) {
            // 1、edit为true且值是string时，渲染input输入框
            if (columnProps.$index === this.index) {
              return (
                <el-input
                  v-model={this.modifyVal}
                  autofocus={true}
                  onBlur={() => {
                    this.index = -1;
                    this.modifyVal = '';
                  }}
                  nativeOnKeyup={e => {
                    if (e.keyCode === 13) {
                      handleChangeText();
                    }
                  }}></el-input>
              );
            }
          }
          if (this.showTooltip) {
            // 2、渲染showToolTip = true的情况，渲染自定义的el-tooltip
            let _width =
              this.$children[0].columnConfig.realWidth || this.$children[0].columnConfig.width;

            // tooltip内部展示的内容vnode，优先渲染template方法
            const $text = h(
              'span',
              {
                class: 'inline-block truncate',
                style: {
                  width: `${_width - 30}px`
                },
                on: this.edit ? { click: handleClick(columnProps) } : {}
              },
              this.expandRender ? [this.expandRender(h, columnProps)] : text
            );
            /**
             * 1、如果有tooltipTempate或者template，tooltip的vnode先推入tooltipTempate生成的vnode
             * 2、默认要有text的vnode
             */
            const toolTipOptions = {
              props: {
                effect: 'dark',
                placement: this.toolTipPlacement ? this.toolTipPlacement(columnProps) : 'top',
                popperOptions: {
                  boundariesElement: 'body'
                }
              }
            };
            const toolTipChildren = [];

            // 如果开启的自定义tooltips：
            // 1、优先获取是否有tooltipTemplage函数
            // 2、没有的话就去找是否有template函数
            if (this.tooltipTemplate) {
              const $tooltipContent = h('div', { slot: 'content' }, [
                this.tooltipTemplate(h, columnProps)
              ]);
              toolTipChildren.push($tooltipContent);
            } else if (this.expandRender) {
              const $tooltipContent = h('div', { slot: 'content' }, [
                this.expandRender(h, columnProps)
              ]);
              toolTipChildren.push($tooltipContent);
            } else {
              toolTipOptions.props.content = text;
            }
            toolTipChildren.push($text);
            // 生成tooltip Vnode
            const $tooltip = h('el-tooltip', toolTipOptions, toolTipChildren);
            return $tooltip;
          } else if (this.$scopedSlots.default) {
            // 3、渲染默认插槽
            return h('div', [this.$scopedSlots.default({ ...columnProps })]);
          } else {
            // 4、渲染默认文本值
            const $text = this.expandRender
              ? h('div', { on: this.edit ? { click: handleClick(columnProps) } : {} }, [
                  this.expandRender(h, columnProps)
                ])
              : h('span', { on: this.edit ? { click: handleClick(columnProps) } : {} }, text);
            return $text;
          }
        }
      };
    }
    return h('el-table-column', tableObj);
  }
};
</script>
