"use client";

import {io} from "socket.io-client";
import Cookies from "js-cookie";
const token = Cookies.get("serviceToken");
export const socket = io("https://ureecr23udx6wd6iraaxnxgrui.srv.us", {
  path: "/socket.io",
  transports: ["websocket"],
  ackTimeout: 60,
  multiplex: true,
  reconnectionDelay: 3000,
  auth: {token},
  secure: true,
});
