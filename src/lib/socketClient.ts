"use client";

import {io} from "socket.io-client";
import Cookies from "js-cookie";
const token = Cookies.get("serviceToken");

export const socket = io("https://pxs4gntvw7asyuvy243qhmtbly.srv.us", {
  path: "/socket.io",
  transports: ["websocket", "polling"],
  ackTimeout: 60000,
  multiplex: true,
  reconnectionDelay: 3000,
  auth: {token: token},
  secure: true,
});
