"use client";

import {io} from "socket.io-client";
import Cookies from "js-cookie";
const token = Cookies.get("serviceToken");
// export const socket = io("https://ifccnie27pujytntfkwzbew2ge.srv.us", {
export const socket = io("https://arcd7vldhha5jxuhxx4xkwxaqu.srv.us", {
  path: "/socket.io",
  transports: ["websocket"],
  ackTimeout: 60,
  multiplex: true,
  reconnectionDelay: 3000,
  auth: {token},
  secure: true,
});
