import type { FormItemTextInfo } from '@oppein-component-plus/hooks'
import { useCreateApi, useFormItemText } from '@oppein-component-plus/hooks'
import OpPrint from './Print.vue'
import OpPrintPage from './PrintPage.vue'

function useOpPrint() {
  const { emit, formTextInfoArr } = useFormItemText()
  const [PreviewComponent] = useCreateApi<unknown, [FormItemTextInfo[], string?]>(OpPrint)

  function showPrintPage(event: MouseEvent, title?: string) {
    emit()
    PreviewComponent.start(formTextInfoArr.value, title)
  }

  return {
    showPrintPage,
  }
}

export { useOpPrint, OpPrintPage }
