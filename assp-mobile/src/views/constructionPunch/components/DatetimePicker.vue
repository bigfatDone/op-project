<script>
import { DatetimePicker, Popup } from "vant";
import dayjs from "dayjs";

export default {
  name: "DatetimePicker",
  components: {
    // eslint-disable-next-line vue/no-unused-components
    [DatetimePicker.name]: DatetimePicker,
    // eslint-disable-next-line vue/no-unused-components
    [Popup.name]: Popup
  },
  model: {
    prop: "value",
    event: "show-value"
  },
  props: {
    value: {
      type: Boolean,
      default: false
    },
    defaultDate: {
      type: [String, Number, Date],
      default: () => new Date()
    }
  },
  data() {
    return {
      show: false,
      minDate: new Date(
        dayjs()
          .subtract(3, "year")
          .format()
      ),
      currentDate: null
    };
  },
  mounted() {
    this.currentDate = this.defaultDate;
  },
  computed: {
    isShow: {
      get: function() {
        return this.value;
      },
      set: function(val) {
        this.$emit("show-value", val);
      }
    }
  },
  methods: {
    onConfirm(value) {
      this.isShow = false;
      this.$emit("confirm", value);
    }
  }
};
</script>

<template>
  <van-popup
    v-model="isShow"
    @onclose="$emit('show-value', false)"
    position="bottom"
  >
    <van-datetime-picker
      v-model="currentDate"
      type="date"
      title="选择年月日"
      :min-date="minDate"
      @cancel="$emit('show-value', false)"
      @confirm="onConfirm"
  /></van-popup>
</template>

<style lang="scss" scoped>
.van-picker,
.van-popup {
  width: 100%;
}
</style>
