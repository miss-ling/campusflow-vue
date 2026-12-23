import axios from "axios";

const http = axios.create({
  baseURL: "/",
  timeout: 6000,
  headers: {
    Accept: "application/json",
  },
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ECONNABORTED") {
      error.userMessage = "读取演示数据超时，请检查本地服务后重试。";
    } else if (!error.response) {
      error.userMessage = "静态 JSON 读取失败，请确认 public/mock/seed.json 可访问。";
    } else {
      error.userMessage = `接口请求失败（HTTP ${error.response.status}）。`;
    }
    return Promise.reject(error);
  },
);

export default http;
