import { useRouter } from "./useVueApi";
import { onMounted } from "vue-demi";
import { HookFunction } from "@oppein/oppein-component";

const { useFeishuSdk } = HookFunction;

const { isFeishu } = useFeishuSdk();
export function useToMobilePage(url) {
  const router = useRouter();
  // 判断当前宽度是否小于 768px
  const isMobile = window.innerWidth < 768;

  function toMobilePage(_url) {
    if (isMobile && !isFeishu() && (_url || url)) {
      window.location.href = _url || url;
    }
  }

  onMounted(() => {
    toMobilePage();
  });

  return {
    isMobile,
    toMobilePage
  };
}
