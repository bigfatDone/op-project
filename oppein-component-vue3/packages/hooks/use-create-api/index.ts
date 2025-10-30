import type { Component } from 'vue-demi'
import { createVNode, onMounted, onUnmounted, render } from 'vue-demi'
import { createTemplatePromise } from '@vueuse/core'
import type { TemplatePromise, TemplatePromiseOptions, TemplatePromiseProps } from '@vueuse/core'

/**
 *  注意：项目需要开启autoImport和autoComponent的vite配置
 * @param component
 * @param id
 */
export function useCreateApi<Return, Args extends any[] = [] >(component: Component, id?: string): TemplatePromise<Return, Args>[]
export function useCreateApi<Return, Args extends any[] = [] >(component: Component, options?: TemplatePromiseOptions, id?: string): TemplatePromise<Return, Args>[]
export function useCreateApi<Return, Args extends any[] = [] >(component: Component, optionsOrId?: TemplatePromiseOptions | string, id?: string): TemplatePromise<Return, Args>[] {
  let options: TemplatePromiseOptions | undefined
  let containerId: string | undefined = id
  if (typeof optionsOrId === 'string') {
    containerId = optionsOrId
    options = undefined
  }
  else {
    options = optionsOrId
  }
  const templatePromise = createTemplatePromise<Return, Args>(options)
  let container: HTMLElement | null = null

  onMounted(() => {
    const vNode = createVNode(templatePromise as Component, null, {
      default: (props: TemplatePromiseProps<Return, Args> & Record<string, unknown>) => {
        return [createVNode(component, props)]
      },
    })
    container = document.createElement('div')
    if (containerId) {
      container.id = containerId
    }
    document.body.appendChild(container)
    render(vNode, container)
  })

  onUnmounted(() => {
    // 回收container
    if (container) {
      document.body.removeChild(container)
    }
  })

  return [
    templatePromise,
  ]
}
export const propsArray = ['promise', 'resolve', 'reject', 'args', 'isResolving', 'options']

export interface PromiseComponentProps<Return, Args extends any[] = []> {
  /**
   * The promise instance.
   */
  promise: Promise<Return> | undefined
  /**
   * Resolve the promise.
   */
  resolve: (v: Return | Promise<Return>) => void
  /**
   * Reject the promise.
   */
  reject: (v: any) => void
  /**
   * Arguments passed to TemplatePromise.start()
   */
  args: Args
  /**
   * Indicates if the promise is resolving.
   * When passing another promise to `resolve`, this will be set to `true` until the promise is resolved.
   */
  isResolving: boolean
}
