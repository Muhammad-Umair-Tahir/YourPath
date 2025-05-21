"use client";

import {io} from "socket.io-client";

export const socket = io("http://127.0.0.1:8000", {
  path: "/socket.io",
  transports: ["websocket"],
  ackTimeout: 60,
  multiplex: true,
  reconnectionDelay: 300,
});
