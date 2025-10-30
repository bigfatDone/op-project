<template>
  <div class="eip-iframe">
    <div v-if="!src">加载中...</div>
    <iframe
      v-else
      :src="src"
      loading="lazy"
      :height="iframeSrcHeight"
      :width="iframeSrcWidth"
      :style="style"
      allowfullscreen
      :frameborder="frameborder"
    ></iframe>
  </div>
</template>
<script>
import i18n from '@/lang/index.js'
import utils from '@/core/utils.js'
import { Loading, Message } from 'element-ui'
import { Base64 } from 'js-base64'
export default {
  name: 'eip-iframe',
  props: {
    iframeSrc: String,
    iframeSrcHeight: String,
    iframeSrcWidth: String,
    lableColor: String,
    frameborder: String,
  },
  data() {
    return {
      src: '',
    }
  },
  computed: {
    style() {
      return {
        borderColor: this.lableColor,
        boxSizing: 'border-box',
        padding: '1em',
      }
    },
  },
  methods: {
    async customEvilJS() {
      let _me = this
      if (this.iframeSrc) {
        let htCustomScript = Base64.decode(this.iframeSrc)
        const formVm = utils.getOnlineFormInstance(_me)
        this.formData = formVm.data
        let messageFunc = Message
        let loadingFunc = Loading
        async function evil() {
          let Fn = Function('req', 'data', 'i18n', 'Message', 'Loading', 'formVm', '_this', htCustomScript) //一个变量指向Function，防止有些前端编译工具报错
          let result = Fn(formVm.$req, formVm.data, i18n, messageFunc, loadingFunc, formVm, _me)
          return result
        }
        let resultValue = await evil()
        if (resultValue) {
          this.src = resultValue
        }
      }
    },
  },
  created() {},
  mounted() {
    this.customEvilJS()
  },
}
</script>
<style lang="scss" scoped>
.eip-iframe {
  padding: 1em;
}
</style>
