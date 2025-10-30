import { useRouter } from "@/hooks/useVueApi";
export function useLinkToIframe(origin = "*", force = false) {
  const router = useRouter();
  const forceVueRouter = force;
  function routeToWithIframe(routeObj, pageMsg = null, id = "assp") {
    if (forceVueRouter) {
      router.push(routeObj);
      return;
    }
    if (window.top !== window) {
      window.parent.postMessage(
        {
          identfier: id,
          pageMsg,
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
