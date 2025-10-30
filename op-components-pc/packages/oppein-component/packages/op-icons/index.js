const svgs = import.meta.globEager('../../src/icons/svg/*.svg')
import SvgIcon from '@/components/common/SvgIcon/index.vue'
const OpIcons = {}
OpIcons.install = (Vue) => {
  Vue.component('SvgIcon', SvgIcon)
  svgs
}

export default OpIcons
