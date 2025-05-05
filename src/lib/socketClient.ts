"use client";

import {io} from "socket.io-client";

export const socket = io("https://slim-scarlet-mypath-e9e4bf2b.koyeb.app", {
  path: "/socket.io",
  transports: ["websocket"],
});
