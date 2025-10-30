// 创建悬浮图标
let URL = process.env.VUE_APP_ASSP_MOBILE + "/intelligent/#/keyue";
let isIframeShow = false;
let isOpenIframe = false;
function createFloatingIcon() {
  const icon = document.createElement("div");
  icon.style.position = "fixed";
  icon.style.bottom = "20px";
  icon.style.right = "20px";
  icon.id = "keyue-icon";
  icon.style.width = "50px";
  icon.style.zIndex = "9998";
  icon.style.height = "50px";
  icon.style.backgroundColor = "#007bff";
  icon.style.borderRadius = "50%";
  icon.style.cursor = "pointer";
  icon.style.display = "flex";
  icon.style.alignItems = "center";
  icon.style.justifyContent = "center";
  icon.style.color = "white";
  icon.style.fontSize = "24px";
  icon.innerText = "?";
  document.body.appendChild(icon);

  icon.addEventListener("click", function() {
    if (isOpenIframe) {
      if (isIframeShow) {
        shrinkIframeWindow();
      } else {
        showIframeWindow();
      }
    } else {
      openIframeWindow();
      isOpenIframe = true;
    }
  });
}
function createCustomSvgIcon() {
  const xmlns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(xmlns, "svg");
  svg.setAttribute("t", "1720140957531");
  svg.setAttribute("class", "icon");
  svg.setAttribute("fill", "#ffffff");
  svg.setAttribute("viewBox", "0 0 1024 1024");
  svg.setAttribute("version", "1.1");
  svg.setAttribute("xmlns", xmlns);
  svg.setAttribute("p-id", "4453");
  svg.setAttribute("width", "200");
  svg.setAttribute("height", "200");

  const path = document.createElementNS(xmlns, "path");
  path.setAttribute(
    "d",
    "M450.512 382.624L211.888 144H288a48 48 0 1 0 0-96H96a48 48 0 0 0-48 48v192a48 48 0 1 0 96 0v-76.112l238.624 238.624 0.048-0.048c8.64 8.352 20.368 13.536 33.328 13.536a48 48 0 0 0 48-48c0-12.96-5.184-24.688-13.552-33.328l0.064-0.048zM416 560c-12.96 0-24.688 5.2-33.312 13.568l-0.048-0.064L144 812.112V736a48 48 0 1 0-96 0v192a48 48 0 0 0 48 48h192a48 48 0 1 0 0-96h-76.112l238.624-238.624-0.048-0.048c8.352-8.64 13.536-20.352 13.536-33.328a48 48 0 0 0-48-48z m512 128a48 48 0 0 0-48 48v76.112L641.376 573.488l-0.048 0.048A47.84 47.84 0 0 0 608 560a48 48 0 0 0-48 48c0 12.976 5.184 24.688 13.568 33.328l-0.064 0.048L812.112 880H736a48 48 0 1 0 0 96h192a48 48 0 0 0 48-48V736a48 48 0 0 0-48-48z m0-640H736a48 48 0 1 0 0 96h76.112L573.488 382.624l0.048 0.048A47.872 47.872 0 0 0 560 416a48 48 0 0 0 48 48c12.976 0 24.688-5.2 33.328-13.552l0.048 0.048L880 211.888V288a48 48 0 1 0 96 0V96a48 48 0 0 0-48-48z"
  );
  path.setAttribute("p-id", "4454");

  svg.appendChild(path);
  return svg;
}

function createHandle(targetElement, iframeEle) {
  const handle = createCustomSvgIcon();
  handle.style.width = "14px";
  handle.style.height = "14px";
  handle.style.position = "absolute";
  handle.style.left = "0";
  handle.style.top = "0";
  handle.style.zIndex = "3001";
  handle.style.cursor = "nwse-resize"; // 设置适当的光标
  // 将把手添加到目标元素中
  targetElement.appendChild(handle);
  // targetElement.style.position = "relative"; // 确保目标元素是定位的

  let startX, startY, startWidth, startHeight;

  handle.addEventListener("mousedown", function(e) {
    startX = e.clientX;
    startY = e.clientY;
    startWidth = parseInt(
      document.defaultView.getComputedStyle(targetElement).width,
      10
    );
    startHeight = parseInt(
      document.defaultView.getComputedStyle(targetElement).height,
      10
    );
    document.documentElement.addEventListener("mousemove", doDrag, false);
    document.documentElement.addEventListener("mouseup", stopDrag, false);
  });

  function doDrag(e) {
    iframeEle.style.width = targetElement.style.width =
      startWidth + startX - e.clientX + "px";
    iframeEle.style.height = targetElement.style.height =
      startHeight + startY - e.clientY + "px";
  }

  function stopDrag() {
    document.documentElement.removeEventListener("mousemove", doDrag, false);
    document.documentElement.removeEventListener("mouseup", stopDrag, false);
  }
}

// 收缩iframe窗口
function shrinkIframeWindow() {
  if (!isIframeShow) {
    return;
  }
  const iframe = document.getElementById("keyue-iframe");
  // iframe隐藏
  isIframeShow = false;
  // 收缩的时候加上动画
  iframe.style.display = "none";

  // icon文本改成 -
  document.getElementById("keyue-icon").innerText = "-";
  // 通过postMessage发送shrink事件
}
function showIframeWindow() {
  if (isIframeShow) {
    return;
  }
  const iframe = document.getElementById("keyue-iframe");
  // iframe显示
  isIframeShow = true;
  iframe.style.display = "block";
  // icon文本改成 ?
  document.getElementById("keyue-icon").innerText = "?";
  // 通过postMessage发送show事件
}
// 打开iframe窗口
function openIframeWindow() {
  isIframeShow = !isIframeShow;
  // 如果id为keyue-iframe的iframe已经存在，则不再创建
  if (document.getElementById("keyue-iframe")) {
    return;
  }
  const containerDiv = document.createElement("div");
  containerDiv.id = "keyue-container";
  containerDiv.style.height = "700px";
  containerDiv.style.position = "fixed";
  containerDiv.style.bottom = "100px";
  containerDiv.style.width = "500px";
  containerDiv.style.right = "20px";
  containerDiv.style.zIndex = "3000";

  const iframe = document.createElement("iframe");
  // iframe创建ID，方便后续操作
  iframe.id = "keyue-iframe";
  iframe.style.position = "absolute";
  // iframe.style.bottom = "100px";
  // iframe.style.zIndex = "9999";
  // iframe.style.right = "20px";
  iframe.style.width = "500px";
  iframe.style.height = "700px";
  iframe.style.border = "1px solid #ccc";
  iframe.style.overflow = "auto";
  iframe.src = URL; // 替换为实际的URL
  containerDiv.appendChild(iframe);
  document.body.appendChild(containerDiv);
  createHandle(containerDiv, iframe);
  // 通过postMessage接受iframe的关闭事件
  window.addEventListener("message", function(e) {
    if (e.data === "close") {
      document.body.removeChild(iframe);
      isOpenIframe = false;
    }
  });
  // 通过postMessage接受iframe的shrink事件, iframe隐藏
  window.addEventListener("message", function(e) {
    if (e.data === "shrink") {
      shrinkIframeWindow();
    }
  });
}

// 初始化SDK
export function initSdk(token) {
  // 如果当前页面是URL页面，则不创建悬浮图标
  if (window.location.href.includes(URL)) {
    return;
  }
  if (token) {
    URL = URL + "?token=" + token;
  }
  createFloatingIcon();
}

// 页面加载完成后初始化SDK
// window.onload = initSdk;
