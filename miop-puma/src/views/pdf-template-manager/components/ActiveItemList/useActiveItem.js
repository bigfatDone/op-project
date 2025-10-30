import { ref } from 'vue'
import { SlateTransforms } from '@wangeditor/editor'

export function useActiveItem(editor, textDom) {
  const editorInst = ref(editor)

  function insertItem(item) {
    const _node = {
      type: 'activeItem',
      name: item.name,
      key: item.key,
      id: new Date().valueOf(),
      children: [{ text: '' }],
    }
    editorInst.value.restoreSelection()
    // const { selection } = editorInst.value
    SlateTransforms.insertNodes(editorInst.value, _node)
  }

  function changeItem({ name, key, id }) {
    console.log('changeItem', { name, key, id, textDom })

    // TODO: 这里可以替换自定义元素
    const currentItem = textDom.value.content.querySelector(`span[data-active-id="${id}"]`)
    currentItem.setAttribute('data-key', 'testtest')
    currentItem.setAttribute('data-name', '测试111')
    currentItem.innerHTML = `$testtest$`
    return textDom.value.innerHTML
  }

  return {
    insertItem,
    changeItem,
  }
}
