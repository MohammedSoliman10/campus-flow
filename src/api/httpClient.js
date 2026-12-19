import axios from "axios";

import { handleRequest } from "./mockBackend.js";

/*
  Axios client used by the whole app.

  It is a real Axios instance, but its "adapter" (the part that normally
  sends the request over the network) is replaced with our local mock
  backend. The rest of the app does not know the difference: it still gets
  promises, response objects and AxiosError errors with error.response.
*/

// A small delay makes loading states visible, like a real request would.
const NETWORK_DELAY_MS = 300;

const STATUS_TEXT = {
  200: "OK",
  201: "Created",
  204: "No Content",
  400: "Bad Request",
  404: "Not Found",
};

async function mockAdapter(config) {
  await new Promise((resolve) => setTimeout(resolve, NETWORK_DELAY_MS));

  const method = config.method.toLowerCase();

  // Axios joins baseURL "/api" and url "/courses" into "/api/courses".
  const url = config.url.replace(/^\/api/, "");

  // Axios turns request bodies into JSON text before calling the adapter.
  const body = config.data ? JSON.parse(config.data) : undefined;

  const { status, data } = handleRequest({ method, url, body });

  const response = {
    data,
    status,
    statusText: STATUS_TEXT[status] ?? "",
    headers: {},
    config,
    request: null,
  };

  if (status >= 200 && status < 300) {
    return response;
  }

  // Same shape as a failed real request: an AxiosError with error.message
  // and error.response.data.message.
  const message = data?.message ?? `Request failed with status ${status}`;
  throw new axios.AxiosError(message, "ERR_BAD_RESPONSE", config, null, response);
}

const httpClient = axios.create({
  baseURL: "/api",
  adapter: mockAdapter,
  headers: { "Content-Type": "application/json" },
});

export default httpClient;
