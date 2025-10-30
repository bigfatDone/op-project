<template>
  <div v-if="isPc != null">
    <div v-if="isPc">
      <PcPlaffrom
        :validate="validate"
        :value="value"
        :name="inputName"
        :placeholder="placeholder"
        :permission="permission"
        :single="single"
        :listFunc="listFunc"
        :config="config"
        :isInvented="isInvented"
        :appendToBody="appendToBody"
        :resultArray="resultArray"
        :selectCurrent="selectCurrent"
        @input="getValue"
      />
    </div>
    <div v-else>
      <MobilePlaffrom
        :validate="validate"
        :value="value"
        :name="inputName"
        :placeholder="placeholder"
        :permission="permission"
        :single="single"
        :listFunc="listFunc"
        :config="config"
        :isInvented="isInvented"
        :appendToBody="appendToBody"
        :resultArray="resultArray"
        :selectCurrent="selectCurrent"
        @input="getValue"
      />
    </div>
  </div>
</template>
<script>
import PcPlaffrom from './plaffrom/PcPlaffrom.vue'
import MobilePlaffrom from './plaffrom/MobilePlaffrom'
import { isMobile } from '@/helper/env.js'
import validateName from '@/mixins/validate-name'
export default {
  name: 'eip-shop-selector',
  mixins: [validateName],
  props: {
    validate: [String, Object],
    value: [String, Object],
    name: String,
    placeholder: String,
    permission: String,
    single: {
      type: Boolean,
      default: false,
    },
    config: Object,
    isInvented: Boolean,
    appendToBody: {
      type: Boolean,
      default: false,
    },
    // 这个 resultArray 是啥？
    resultArray: {
      type: Boolean,
      default: true,
    },
    selectCurrent: Boolean,
  },
  components: { PcPlaffrom, MobilePlaffrom },
  data() {
    return {
      isPc: null,
      listFunc: null,
    }
  },
  mounted() {
    this.isPc = !isMobile()
  },
  methods: {
    getValue(value) {
      this.$emit('input', value)
    },
  },
}
</script>
