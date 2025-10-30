import { isPCWidth } from '@/helper/env'

export default {
  computed: {
    platform() {
      return isPCWidth() ? 'PC' : 'H5'
    },
  },
  methods: {
    customBack() {
      try {
        if (window.plus || plus) {
          const ws = plus.webview.currentWebview()
          ws.parent().close()
        } else {
          this.$router.back()
        }
      } catch (_) {
        window.close()
      }
    },
  },
}
