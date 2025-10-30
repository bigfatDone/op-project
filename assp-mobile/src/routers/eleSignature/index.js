module.exports = [
  {
    path: "/eleSignature",
    name: "eleSignature",
    component: () => import("@/views/eleSignature/index"),
    props: true,
    meta: {
      // keepAlive: true
      isHome: true
    }
  },
  {
    path: "/waitMyEleSignature",
    name: "waitMyEleSignature",
    component: () => import("@/views/eleSignature/index"),
    props: true,
    meta: {
      // keepAlive: true
      isHome: true,
      active: 0
    }
  },
  {
    path: "/myEleSignature",
    name: "myEleSignature",
    component: () => import("@/views/eleSignature/index"),
    props: true,
    meta: {
      // keepAlive: true
      isHome: true,
      active: 1
    }
  },
  {
    path: "/eleSignatureDetail",
    name: "eleSignatureDetail",
    component: () => import("@/views/eleSignature/eleSignatureDetail"),
    props: true
  },
  {
    path: "/eleSignProcess",
    name: "eleSignProcess",
    component: () => import("@/views/eleSignature/eleSignProcess"),
    props: true
  }
];
