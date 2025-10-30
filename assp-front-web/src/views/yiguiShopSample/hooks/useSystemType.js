import { ref } from "vue-demi";
export default function useSystemType() {
  const isMtds = ref(false);
  if (window.location.search.includes("Mtds") || window !== top) {
    isMtds.value = true;
  } else {
    isMtds.value = false;
  }

  return {
    isMtds
  };
}
