import axios from "axios";
import jsCookie from "js-cookie";
import store from "../store";
import { userInfoActions } from "../store/user-slice";

// axios instance that sends the logged-in user's token. On 401 the user is
// logged out so pages can send them back to the login screen.
export const authedApi = (token?: string) => {
  const instance = axios.create({
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  instance.interceptors.response.use(undefined, (error) => {
    if (error?.response?.status === 401) {
      store.dispatch(userInfoActions.userLogout());
      jsCookie.remove("userInfo");
    }
    return Promise.reject(error);
  });
  return instance;
};
