<script lang="jsx">
import dataFilter from '@/filters/date'
import { get } from '@/helper/tool'
import Draggable from 'vuedraggable'
import { Base64 } from 'js-base64'
import { isBase64 } from '@/helper/util'
export default {
  components: {
    Draggable,
  },
  props: {
    /**
     *  column内容渲染函数
     *  @param h createElement方法
     *  @param props  同el-column的作用域插槽props
     */
    template: {
      type: [Function, null, String],
      default: null,
    },
    /**
     *  toolTip自定义内容渲染函数
     *  @param h createElement方法
     *  @param props  同el-column的作用域插槽props
     */
    tooltipTemplate: {
      type: [Function, null],
      default: null,
    },
    toolTipPlacement: {
      type: [Function, null],
      default: null,
    },
    showTooltip: {
      type: Boolean,
      default: false,
    },
    edit: {
      type: Boolean,
      default: false,
    },
    formatDate: {
      type: String,
      default: '',
    },
    initDisplayedColumn: Boolean,
    initDisplayedColumnIndex: {
      type: Number,
      default: null,
    },
    hidden: {
      type: Boolean,
      default: false,
    },
    align: {
      type: String,
      default: 'center',
    },
  },
  data() {
    return {
      index: -1,
      modifyVal: '',
      displayColumns: [],
    }
  },
  computed: {
    expandRender({ template }) {
      let tlp = ''
      if (template) {
        tlp = isBase64(template) ? Base64.decode(template) : template
        return eval(tlp)
      }
      return tlp
    },
  },
  mounted() {
    // 由于子组件先执行mounted，所以增加nextTick让赋值逻辑确保在父组件执行完之后；
    this.$nextTick(() => {
      if (this.$parent.$parent.displayedColumnList) {
        this.displayColumns = [...this.$parent.$parent.displayedColumnList]
      }
    })
  },
  render(h) {
    const controlType = ['index', 'selection']
    // el-table vnode对象配置
    const tableObj = {
      props: {
        ...Object.assign({}, { align: this.align }, this.$attrs),
      },
      on: {
        ...this.$listeners,
      },
    }

    // 默认开启el-table-column的showOverflowTooltip
    if (!this.showTooltip && !this.$scopedSlots.default) {
      // FIXME: 这里element-ui有一个bug，动态渲染column如果开启tooltip，会出现计算错误的问题
      tableObj.props.showOverflowTooltip = true
    }

    // index和selection类型不进行插槽处理
    if (!controlType.includes(this.$attrs.type)) {
      tableObj.scopedSlots = {
        default: (columnProps) => {
          const currentKey = this.$attrs.prop
          const originText = get(columnProps.row, currentKey || '')[0] || ''
          let text = ''
          const isStringText = typeof originText === 'string'
          // column点击事件
          const handleClick = (val) => {
            return () => {
              if (val.$index === columnProps.$index && this.edit) {
                this.modifyVal = originText
                this.index = val.$index
              }
              this.$emit('columnClick', {
                scope: val,
                key: currentKey,
              })
            }
          }
          // columnText修改时间
          const handleChangeText = () => {
            if (this.modifyVal !== originText) {
              this.$emit('textChange', {
                scope: columnProps,
                key: currentKey,
                val: this.modifyVal,
              })
            }
            this.index = -1
            this.modifyVal = ''
          }

          // 处理时间戳类型的数据
          if (this.$attrs.type === 'date') {
            text = dataFilter(originText, this.formatDate || 'YYYY-MM-DD HH:mm:ss')
          } else {
            text = originText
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
                    this.index = -1
                    this.modifyVal = ''
                  }}
                  nativeOnKeyup={(e) => {
                    if (e.keyCode === 13) {
                      handleChangeText()
                    }
                  }}
                ></el-input>
              )
            }
          }
          // 开关组件显示
          if (this.$attrs.type === 'switch') {
            return (
              <el-input
                v-model={this.modifyVal}
                autofocus={true}
                onBlur={() => {
                  this.index = -1
                  this.modifyVal = ''
                }}
                nativeOnKeyup={(e) => {
                  if (e.keyCode === 13) {
                    handleChangeText()
                  }
                }}
              ></el-input>
            )
          }
          if (this.showTooltip) {
            // 2、渲染showToolTip = true的情况，渲染自定义的el-tooltip
            let _width = this.$children[0].columnConfig.realWidth || this.$children[0].columnConfig.width

            // tooltip内部展示的内容vnode，优先渲染template方法
            const $text = h(
              'span',
              {
                class: 'inline-span',
                style: {
                  width: `${_width - 21}px`,
                  verticalAlign: 'middle',
                },
                on: this.edit ? { click: handleClick(columnProps) } : {},
              },
              this.expandRender ? [this.expandRender(h, columnProps)] : text
            )
            /**
             * 1、如果有tooltipTempate或者template，tooltip的vnode先推入tooltipTempate生成的vnode
             * 2、默认要有text的vnode
             */
            const toolTipOptions = {
              props: {
                effect: 'dark',
                placement: this.toolTipPlacement ? this.toolTipPlacement(columnProps) : 'top',
                popperOptions: {
                  boundariesElement: 'body',
                },
              },
            }
            const toolTipChildren = []

            // 如果开启的自定义tooltips：
            // 1、优先获取是否有tooltipTemplage函数
            // 2、没有的话就去找是否有template函数
            if (this.tooltipTemplate) {
              const $tooltipContent = h('div', { slot: 'content' }, [this.tooltipTemplate(h, columnProps)])
              toolTipChildren.push($tooltipContent)
            } else if (this.expandRender) {
              const $tooltipContent = h('div', { slot: 'content' }, [this.expandRender(h, columnProps)])
              toolTipChildren.push($tooltipContent)
            } else {
              toolTipOptions.props.content = text + ''
            }
            toolTipChildren.push($text)
            // 生成tooltip Vnode
            const $tooltip = h('el-tooltip', toolTipOptions, toolTipChildren)
            return $tooltip
          } else if (this.$scopedSlots.default) {
            // 3、渲染默认插槽
            return h('div', [this.$scopedSlots.default({ ...columnProps })])
          } else {
            // 4、渲染默认文本值
            const $text = this.expandRender
              ? h('div', { on: this.edit ? { click: handleClick(columnProps) } : {} }, [
                  this.expandRender(h, columnProps),
                ])
              : h('span', { on: this.edit ? { click: handleClick(columnProps) } : {} }, text)
            return $text
          }
        },
        // 处理自定义表头，增加initDisplayedColumn的功能
        header: (columnProps) => {
          // 由于子组件先执行mounted，所以增加nextTick让赋值逻辑确保在父组件执行完之后；
          const label = columnProps.column.label
          if (
            this.initDisplayedColumn ||
            (this.initDisplayedColumnIndex != null && this.initDisplayedColumnIndex === columnProps.$index)
          ) {
            const opTableVnode = this.$parent.$parent
            // 配置按钮
            const dropdownVnode = (
              <el-dropdown style="position:absolute;right:0;top:0" trigger="click">
                <i
                  class="el-icon-s-tools config-icon"
                  onClick={() => {
                    opTableVnode.columnList = opTableVnode.tableStore.getColumns(opTableVnode._tableId)
                  }}
                ></i>
                <el-dropdown-menu slot="dropdown" class="drop-container">
                  <el-checkbox-group v-model={this.displayColumns} class="column-display-checkbox">
                    <draggable
                      v-model={opTableVnode.columnList}
                      ghost-class="ghost"
                      draggable=".movable"
                      group="column"
                      class="grid-area"
                    >
                      {opTableVnode.columnList.map((c) => {
                        return (
                          <el-checkbox class="movable" label={c.prop}>
                            {c.label}
                          </el-checkbox>
                        )
                      })}
                    </draggable>
                  </el-checkbox-group>
                  <div class="btn-area">
                    <el-button
                      type="primary"
                      onClick={() => {
                        if (this.displayColumns.length == 0) {
                          this.$message.error(`最少保留一项！`)
                          return false
                        }
                        opTableVnode.submitColumnDisplay(this.displayColumns)
                      }}
                    >
                      确定
                    </el-button>
                  </div>
                </el-dropdown-menu>
              </el-dropdown>
            )
            return h('div', { style: { position: 'relative' } }, [label, dropdownVnode])
          } else if (this.headerTooltip) {
            const tooltipVnode = (
              <span>
                {label}
                <el-tooltip style="cursor:pointer" effect="dark" content={this.headerTooltip} placement="top">
                  <svg
                    t="1690254873478"
                    viewBox="0 0 1024 1024"
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    p-id="719"
                    width="12"
                    height="12"
                    style="margin-left: 2px;"
                  >
                    <path
                      d="M511.3 959.4C264 959.4 63.2 759 63.2 511.4S263.7 63.3 511.3 63.3s448.1 200.5 448.1 448.1-200.8 448-448.1 448z m0-836C296.9 123.4 123 297.2 123 511.7S296.8 900 511.3 900s388.3-173.8 388.3-388.3-173.9-388.3-388.3-388.3z"
                      fill="#060001"
                      p-id="720"
                    ></path>
                    <path
                      d="M588.7 529.2c-40.3 23.5-53.3 61.6-51.6 98.6 0 12.6-10.2 22.8-22.8 22.8h-11.8c-12.9 0-23.2-10.6-22.8-23.5 0.5-15.8 2.1-36.6 6.7-52.7 7.4-24.5 22.7-57.6 51.6-78.1 50.7-33.6 79.6-68.1 76.2-103.7-5-50.7-40-77.5-93.7-80.9-50.5-1.4-86.1 21-106.7 67.2-8.5 19.1-31 27.5-49.9 18.5-13.1-6.3-19.2-21.6-14-35.2l0.8-2.1c27.9-71.8 87.9-106.7 179.9-103.7 91 5 142 56.7 145.8 130.2 5 52.3-21.9 100.7-87.7 142.6z m-86.4 239c-17.9 0-32.5-15.7-32.5-33.7v1c0-17.9 14.5-32.5 32.5-32.5 17.9 0 32.5 14.5 32.5 32.5v-1c-0.1 17.9-14.6 33.7-32.5 33.7z"
                      fill="#060001"
                      p-id="721"
                    ></path>
                  </svg>
                </el-tooltip>
              </span>
            )
            return tooltipVnode
          } else if (this.$scopedSlots.header) {
            // 渲染头部插槽
            return h('div', [this.$scopedSlots.header({ ...columnProps })])
          } else {
            return label
          }
        },
      }
    }
    if (!this.hidden) {
      return h('el-table-column', tableObj)
    } else {
      return h('')
    }
  },
}
</script>
<style lang="postcss">
.inline-span {
  display: inline-block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.config-icon {
  font-size: 16px;
  cursor: pointer;
}
.drop-container {
  padding: 10px 8px;
  .column-display-checkbox {
    padding-bottom: 10px;
    max-width: 600px;
  }
  .grid-area {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .btn-area {
    padding-top: 10px;
    border-top: 1px solid #efefef;
    text-align: center;
  }
}
</style>
