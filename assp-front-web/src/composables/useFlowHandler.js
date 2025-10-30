import { useRoute, useRouter } from "@/hooks/useVueApi";
export function useFlowHandler() {
  const route = useRoute();
  const router = useRouter();

  const handleRouterBack = () => {
    const { sourceFrom } = route.query;
    if (sourceFrom && sourceFrom === "oa") {
      router.push("/v-todo");
    } else if (sourceFrom && sourceFrom === "mvue") {
      window.close();
    } else {
      router.go(-1);
    }
  };
  return {
    handleRouterBack
  };
}
