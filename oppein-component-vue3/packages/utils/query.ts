export function getOauth2AccessToken(name?: string) {
  return getQueryString(name || 'Oauth2-AccessToken') || getCookie('Oauth2-AccessToken') || sessionStorage.getItem(name || 'Oauth2-AccessToken')
}

export function getQueryString(name: string) {
  const query = window.location.href.split('?')[1]
  if (!query)
    return false
  const vars = query.split('&')
  for (let i = 0; i < vars.length; i++) {
    const pair = vars[i].split('=')
    if (pair[0] === name) {
      return pair[1]
    }
  }
  return false
}

export function getCookie(name: string) {
  const arr = document.cookie.split('; ')
  for (let i = 0; i < arr.length; i++) {
    const arr2 = arr[i].split('=')
    if (arr2[0] === name) {
      return arr2[1]
    }
  }
  return ''
}
