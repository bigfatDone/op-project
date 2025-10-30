<template>
  <div>{{ text }}</div>
</template>
<script>
import { defineComponent } from 'vue-demi'
import { useIntervalsVal } from '../hooks/useIntervalsVal'
import props from '../props'
export default defineComponent({
  name: 'OpIntervalsSelect',
  props: { ...props },
  setup(props) {
    const { text } = useIntervalsVal(props)

    return {
      text
    }
  }
})
</script>
