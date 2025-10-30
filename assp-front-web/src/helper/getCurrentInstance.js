import { getCurrentInstance } from "vue-demi";
function proxyGetCurrentInstance() {
  const proxy = getCurrentInstance().proxy;
  const emit = proxy.$emit.bind(proxy);
  const { $vnode: vnode, $slots: slots, $refs, $root: root } = proxy;
  return {
    vnode,
    slots,
    root,
    $refs,

    emit
  };
}

export { proxyGetCurrentInstance };
