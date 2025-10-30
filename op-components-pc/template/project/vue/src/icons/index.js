import Vue from 'vue'
import SvgIcon from '@/components/common/SvgIcon' // svg component
import.meta.globEager('./svg/*.svg')
// register globally
Vue.component('SvgIcon', SvgIcon)
