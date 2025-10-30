export function getOauth2AccessToken() {
  const token =
    getQueryString("token") ||
    getCookie("Oauth2-AccessToken") ||
    sessionStorage.getItem("Oauth2-AccessToken") ||
    "";
  // 如果cookie的token和sessionStorage的token不一致，删除sessionStorage的token
  if (token !== sessionStorage.getItem("Oauth2-AccessToken")) {
    sessionStorage.removeItem("Oauth2-AccessToken");
  }

  if (token && !sessionStorage.getItem("Oauth2-AccessToken")) {
    sessionStorage.setItem("Oauth2-AccessToken", token);
  }
  return token;
}

export function getQueryString(name) {
  const query = window.location.href.split("?")[1];
  if (!query) return false;
  const vars = query.split("&");
  for (let i = 0; i < vars.length; i++) {
    const pair = vars[i].split("=");
    if (pair[0] === name) {
      return pair[1];
    }
  }
  return false;
}

export function getCookie(name) {
  const arr = document.cookie.split("; ");
  for (let i = 0; i < arr.length; i++) {
    const arr2 = arr[i].split("=");
    if (arr2[0] === name) {
      return arr2[1];
    }
  }
  return "";
}
