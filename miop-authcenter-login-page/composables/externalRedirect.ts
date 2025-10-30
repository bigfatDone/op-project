import { useNuxtApp } from '#app'
import { sendRedirect } from 'h3'

export default function externalRedirect(
  url: string,
  code = 301
): never | Promise<void> {
  if (/^https?:\/\//.test(url)) {
    console.log(process.server)
    if (process.server) {
      const nuxtApp = useNuxtApp()
      if (nuxtApp.ssrContext && nuxtApp.ssrContext.event) {
        return nuxtApp.callHook('app:redirected').then(() => {
          if (nuxtApp.ssrContext && nuxtApp.ssrContext.event) {
            return sendRedirect(nuxtApp.ssrContext.event, url, code)
          }
        })
      }
    } else {
      window.location.href = url
    }
  }
  throw new Error('Cannot redirect to invalid URL.')
}