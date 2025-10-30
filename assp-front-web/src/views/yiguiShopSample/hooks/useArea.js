import { computed, watch } from "vue-demi";
export default function(data) {
  const arr = ["oneArea", "twoArea", "moreArea"];
  const totalArea = computed(() => {
    const total = arr.reduce((prev, next) => {
      if (data.value[next]) {
        prev += parseFloat(data.value[next]);
      }
      return prev;
    }, 0);
    return total;
  });

  watch(totalArea, val => {
    data.value.totalArea = val || 0;
  });

  return {
    totalArea
  };
}
