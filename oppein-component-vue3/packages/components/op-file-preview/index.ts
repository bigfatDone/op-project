import { useCreateApi } from '@oppein-component-plus/hooks'
import type { ComponentParams } from './types'
import Preview from './FilePreview/Preview.vue'
import OpFilePreview from './ImageViewer/image-viewer.vue'

function useOpFilePreview() {
  const [PreviewComponent] = useCreateApi<unknown, [ComponentParams]>(Preview)

  function showPreview(config: ComponentParams) {
    return PreviewComponent.start(config)
  }

  return { showPreview }
}

export {
  OpFilePreview,
  useOpFilePreview,
}
