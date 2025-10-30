<template>
  <div>
    <MobileOpShopSelector
      v-model="value"
      :appendToBody="true"
      :config="config"
      :validate="validate"
      :name="name"
      :permission="permission"
      :isInvented="isInvented"
      :labelName="labelName"
      :single="single"
      @valueChange="valueChange"
      @onConfirm="onConfirm"
      :listFunc="listFunc"
      @onRemove="onRemove"
    ></MobileOpShopSelector>
  </div>
</template>

<script>
import MobileOpShopSelector from '../components/MobileShopSelector/index.vue'

export default {
  name: 'mobile-eip-shop-selector',
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: {
      type: Boolean,
      default: false,
    },
    config: Object,
    appendToBody: {
      type: Boolean,
      default: false,
    },
    isInvented: Boolean,
    labelName: String,
    listFunc: {
      type: [Function, null],
      default: null,
    },
  },
  components: { MobileOpShopSelector },
  data() {
    return {
      data: [],
    }
  },
  methods: {
    valueChange(value) {
      this.$emit('input', value)
    },
    onConfirm() {
      this.$emit('onConfirm', this.value || '')
    },
    onRemove() {
      this.$emit('input', '')
    },
  },
  created() {},
}
</script>

<style scoped></style>
