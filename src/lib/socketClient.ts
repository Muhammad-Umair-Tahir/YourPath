"use client";

import {io} from "socket.io-client";
import Cookies from "js-cookie";
const token = Cookies.get("serviceToken");
export const socket = io("http://20.193.133.147:8000", {
  path: "/socket.io",
  transports: ["websocket"],
  ackTimeout: 60,
  multiplex: true,
  reconnectionDelay: 3000,
  auth: {token},
  secure: true,
});
