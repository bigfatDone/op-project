import { getCookie } from "./cookieExpand";

export const AuthParams = `AppCode=ASSP&SubAppCode=ASSPPC003&Oauth2-AccessToken=${getCookie(
  "Oauth2-AccessToken"
)}`;
