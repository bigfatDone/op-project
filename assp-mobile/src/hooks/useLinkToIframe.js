import { useRouter } from "@/hooks/useVueApi";
export function useLinkToIframe(origin = "*") {
  const router = useRouter();
  function routeToWithIframe(routeObj, id = "assp") {
    if (window.top !== window) {
      window.parent.postMessage(
        {
          identfier: id,
          ...routeObj
        },
        origin
      );
    } else {
      router.push(routeObj);
    }
  }
  return {
    routeToWithIframe
  };
}
