import { onMounted } from '#imports'
import { storeToRefs } from 'pinia'
import { LoadScript, loadCssFile } from '~/utils/load-script'
import { useLoginStore } from '~~/stores/login'
export function useTheme() {
  onMounted(async () => {
    const loginStore = useLoginStore()
    const {loginQuery, clientConfig} = storeToRefs(loginStore)
    if (loginQuery.value && loginQuery.value.theme) {
      if (clientConfig.value.particles) {
        await LoadScript('https://cdn.staticfile.org/particles.js/2.0.0/particles.min.js')
        window && window.particlesJS?.load('default-page', clientConfig.value.particles)
      }
      if (clientConfig.value.style) {
        loadCssFile(clientConfig.value.style)
      }
    }
  })
}
