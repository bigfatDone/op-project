<script lang="tsx">
import type { VNode } from 'vue'
import { computed, defineComponent, h, useAttrs } from 'vue'
import { dateFilter } from '@oppein-component-plus/utils'
import { ElTableColumn, ElTooltip } from 'element-plus'
import type { TableColumnCtx } from 'element-plus'

interface ColumnScope {
  row: Record<string, any>
  $index: number
  column: TableColumnCtx<any>
}

export default defineComponent({
  name: 'OpColumn',
  props: {
    /**
     *  column内容渲染函数
     *  @param h createElement方法
     *  @param props  同el-column的作用域插槽props
     */
    template: {
      type: Function,
      default: undefined,
    },
    /**
     *  toolTip自定义内容渲染函数
     *  @param h createElement方法
     *  @param props  同el-column的作用域插槽props
     */
    tooltipTemplate: {
      type: Function,
      default: undefined,
    },
    headerTooltip: {
      type: String,
      default: '',
    },
    toolTipPlacement: {
      type: Function,
      default: undefined,
    },
    showTooltip: {
      type: Boolean,
      default: false,
    },
    formatDate: {
      type: String,
      default: '',
    },
    hidden: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { slots }) {
    const expandRender = computed(() => {
      return props.template
    })

    return () => {
      const attrs = useAttrs()
      const controlType = ['index', 'selection']

      const allProps: Record<string, unknown> = {
        ...attrs,
      }

      // 默认开启el-table-column的showOverflowTooltip
      if (!props.showTooltip && !slots.default) {
        // FIXME: 这里element-ui有一个bug，动态渲染column如果开启tooltip，会出现计算错误的问题
        allProps.showOverflowTooltip = true
      }

      let tableSlot: (props: ColumnScope) => VNode
      let headerSlot: (props: ColumnScope) => VNode
      // let tableHeaderSlot: (props: ColumnScope) => VNode
      // index和selection类型不进行插槽处理
      if (!controlType.includes(attrs.type as string)) {
        tableSlot = (columnProps: ColumnScope) => {
          let text = ''
          if (!columnProps)
            return h('div')
          const originText = attrs.prop ? columnProps.row[attrs.prop as string] : ''
          // const isStringText = typeof originText === 'string'
          if (attrs.type === 'date') {
            // 传入的本文或者数字都先转成时间戳
            const timestamp = new Date(originText).getTime()
            text = dateFilter(String(timestamp), props.formatDate || 'YYYY-MM-DD HH:mm:ss')
          }
          else {
            text = originText
          }

          /**
           * vnode渲染优先级
           * TODO: type === radio 逻辑
           * 2、渲染showToolTip = true的情况
           * 3、渲染默认插槽
           * 4、渲染默认文本值
           */
          if (props.showTooltip) {
            const _width = columnProps.column.realWidth || Number(columnProps.column.width)
            const $text = h('span', {
              class: 'inline-span',
              style: {
                verticalAlign: 'middle',
                width: `${_width - 30}px`,
              },
            }, expandRender.value ? [expandRender.value(h, columnProps)] : [text])
            /**
             * 1、如果有tooltipTempate或者template，tooltip的vnode先推入tooltipTempate生成的vnode
             * 2、默认要有text的vnode
             */
            const toolTipOptions: any = {
              effect: 'dark',
              placement: props.toolTipPlacement ? props.toolTipPlacement(columnProps) : 'top',
              popperOptions: {
                boundariesElement: 'body',
              },
            }
            const toolTipChildren: VNode[] = []
            let $tooltipContent: VNode
            // 如果开启的自定义tooltips：
            // 1、优先获取是否有tooltipTemplate函数
            // 2、没有的话就去找是否有template函数
            if (props.tooltipTemplate) {
              $tooltipContent = h('div', null, [props.tooltipTemplate(h, columnProps)])
            }
            else if (expandRender.value) {
              $tooltipContent = h('div', null, [expandRender.value(h, columnProps)])
            }
            else {
              toolTipOptions.content = `${text}`
            }
            toolTipChildren.push($text)
            // 生成tooltip Vnode
            const $tooltip = h(ElTooltip, toolTipOptions, { content: () => $tooltipContent, default: () => toolTipChildren })
            return $tooltip
          }
          else if (slots.default) {
            // 3、渲染默认插槽
            return h('div', [slots.default({ ...columnProps })])
          }
          else {
            // 4、渲染默认文本值
            const $text = expandRender.value
              ? h('div', null, [expandRender.value(h, columnProps)])
              : h('span', null, text)
            return $text
          }
        }

        headerSlot = (columnProps: ColumnScope) => {
          const label = columnProps.column.label
          if (props.headerTooltip) {
            const tooltipVnode = (
              <span>
                {label}
                <el-tooltip style="cursor:pointer" effect="dark" content={props.headerTooltip} placement="top">
                  <svg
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
                    >
                    </path>
                    <path
                      d="M588.7 529.2c-40.3 23.5-53.3 61.6-51.6 98.6 0 12.6-10.2 22.8-22.8 22.8h-11.8c-12.9 0-23.2-10.6-22.8-23.5 0.5-15.8 2.1-36.6 6.7-52.7 7.4-24.5 22.7-57.6 51.6-78.1 50.7-33.6 79.6-68.1 76.2-103.7-5-50.7-40-77.5-93.7-80.9-50.5-1.4-86.1 21-106.7 67.2-8.5 19.1-31 27.5-49.9 18.5-13.1-6.3-19.2-21.6-14-35.2l0.8-2.1c27.9-71.8 87.9-106.7 179.9-103.7 91 5 142 56.7 145.8 130.2 5 52.3-21.9 100.7-87.7 142.6z m-86.4 239c-17.9 0-32.5-15.7-32.5-33.7v1c0-17.9 14.5-32.5 32.5-32.5 17.9 0 32.5 14.5 32.5 32.5v-1c-0.1 17.9-14.6 33.7-32.5 33.7z"
                      fill="#060001"
                      p-id="721"
                    >
                    </path>
                  </svg>
                </el-tooltip>
              </span>
            )
            return tooltipVnode
          }
          else if (slots.header) {
            return h('div', [slots.header({ ...columnProps })])
          }
          else {
            return h('span', label)
          }
        }
      }

      if (props.hidden) {
        return h('div')
      }
      else if (controlType.includes(attrs.type as string)) {
        return h(ElTableColumn, allProps)
      }
      else {
        if (allProps.reserveSelection) {
          delete allProps.reserveSelection
        }
        return h(ElTableColumn, allProps, { default: (props: ColumnScope) => tableSlot(props), header: (props: ColumnScope) => headerSlot(props) })
      }
    }
  },
})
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
    padding-left: 10px;
    max-width: 1000px;
  }
  .grid-area {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
  .btn-area {
    padding-top: 10px;
    border-top: 1px solid #efefef;
    text-align: center;
  }
  .no-drag {
    cursor: no-drop !important;
    .el-checkbox__label {
      color: black;
    }
  }
}
</style>
