import { ref } from "@vue/composition-api";
export function getXTPageHeight() {
  const pageHeight = ref(0);
  function handleResize() {
    pageHeight.value = window.innerHeight - 187;
  }
  window.addEventListener("resize", handleResize);
  handleResize();
  window.addEventListener("beforeunload", () => {
    window.removeEventListener("resize", handleResize);
  });
  return { pageHeight };
}
