import { ACTIVE_ITEM } from './pluginKey'

import { h } from 'snabbdom'
const EVENT_TYPE = {
  ACTIVE_ITEM_CLICK: 'active-item-click',
}
/**
 * 渲染“附件”元素到编辑器
 * @param elem 附件元素，即上文的 myResume
 * @param children 元素子节点，void 元素可忽略
 * @param editor 编辑器实例
 * @returns vnode 节点（通过 snabbdom.js 的 h 函数生成）
 */
function renderActiveItem(elem, children, editor) {
  const { name, key, id } = elem
  const attachVnode = h(
    // HTML tag
    'div',
    // HTML 属性、样式、事件
    {
      props: { contentEditable: false, draggable: true }, // HTML 属性，驼峰式写法
      style: {
        display: 'inline-block',
        padding: '0 0.5em',
        backgroundColor: 'rgba(191, 219, 254)',
        fontSize: '14px',
        borderRadius: '10px',
        margin: '0 4px',
        cursor: 'pointer',
      }, // style ，驼峰式写法
      on: {
        click(e) {
          editor.emit(EVENT_TYPE.ACTIVE_ITEM_CLICK, {
            name,
            key,
            id,
            event: e,
          })
        } /* 其他... */,
      },
    },
    // 子节点
    [name]
  )

  return attachVnode
}

/**
 *
 * @param elem
 * @param childrenHtml 子节点的 HTML 代码，void 元素可忽略
 * @returns
 */
function avtiveItemToHtml(elem, childrenHtml) {
  // 获取附件元素的数据
  const { key, name, id } = elem

  // 生成 HTML 代码
  const html = `<span
          data-w-e-type="${ACTIVE_ITEM}"
          data-w-e-is-void
          data-w-e-is-inline
          data-key="${key}"
          data-active-id="${id}"
          data-name="${name}">$${key}$</span>`

  return html
}

/**
 * 解析 HTML 字符串，
 * @param domElem HTML 对应的 DOM Element
 * @param children 子节点
 * @param editor editor 实例
 * @returns
 */
function parseActiveItemHtml(domElem, children, editor) {
  // 从 DOM element 中获取“附件”的信息
  const name = domElem.getAttribute('data-name') || ''
  const key = domElem.getAttribute('data-key') || ''
  const id = domElem.getAttribute('data-active-id') || ''

  // 生成元素（按照此前约定的数据结构）
  const activeItem = {
    type: ACTIVE_ITEM,
    name,
    key,
    id,
    children: [{ text: '' }], // void node 必须有 children ，其中有一个空字符串，重要！！！
  }

  return activeItem
}

const renderElemConf = {
  type: ACTIVE_ITEM,
  renderElem: renderActiveItem,
}
const elemToHtmlConf = {
  type: ACTIVE_ITEM, // 新元素的 type ，重要！！！
  elemToHtml: avtiveItemToHtml,
}

const parseHtmlConf = {
  selector: 'span[data-w-e-type="activeItem"]', // CSS 选择器，匹配特定的 HTML 标签
  parseElemHtml: parseActiveItemHtml,
}

export { renderElemConf, elemToHtmlConf, parseHtmlConf, EVENT_TYPE }
