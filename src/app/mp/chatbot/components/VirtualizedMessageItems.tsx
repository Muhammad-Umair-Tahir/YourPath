// "use client";
// import {Virtuoso, VirtuosoHandle} from "react-virtuoso";
// import {useState, useRef, useEffect, memo, useCallback} from "react";
// import {socket} from "@/lib/socketClient";
// import {useChatbotStore} from "../../store/chatbotStore";
// import Cookies from "js-cookie";
// import {ChevronDown} from "lucide-react";
// import {Role} from "@/types";
// import MessageItem from "./Messages";

// const ChatbotMessages = memo(() => {
//   const token = Cookies.get("serviceToken");

//   const messages = useChatbotStore(useCallback((state) => state.messages, []));
//   const sessionID = useChatbotStore(useCallback((state) => state.sessionID, []));
//   const setMessages = useChatbotStore(useCallback((state) => state.setMessages, []));
//   const [isButtonVisible, setIsButtonVisible] = useState(false);
//   const messagesEndRef = useRef<HTMLDivElement>(null);
//   const scrollContainerRef = useRef<HTMLDivElement>(null);
//   const virtuosoRef = useRef<VirtuosoHandle>(null);

//   const scrollToBottom = () => {
//     virtuosoRef.current?.scrollToIndex({
//       index: messages.length - 1,
//       behavior: "smooth",
//     });
//   };

//   useEffect(() => {
//     if (messages.length > 0) {
//       scrollToBottom();
//     }
//   }, [messages]);

//   const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
//     const {scrollTop, scrollHeight, clientHeight} = e.currentTarget;
//     const isNearBottom = scrollHeight - scrollTop - clientHeight < 200;
//     setIsButtonVisible(!isNearBottom);
//   };

//   useEffect(() => {
//     if (!socket.connected) {
//       socket.connect();
//     }

//     const handleResponseChunk = (data: {type: string; role: Role; chunk: string}) => {
//       setMessages((prev: any) => {
//         const lastMessage = prev[prev.length - 1];
//         const newMessage = {
//           type: data.type,
//           content: data.chunk,
//           role: data.role,
//           conversation_id: sessionID,
//           category: "chat",
//         };

//         if (lastMessage?.role === "PathAI") {
//           return prev.map((msg: any, index: any) =>
//             index === prev.length - 1 ? {...msg, content: msg.content + newMessage.content} : msg,
//           );
//         }
//         return [...prev, newMessage];
//       });
//     };

//     socket.emit("join_room", {user_id: token, chat_id: sessionID});
//     socket.on("response_chunk", handleResponseChunk);

//     return () => {
//       socket.off("response_chunk", handleResponseChunk);
//     };
//   }, [sessionID]);

//   return (
//     <>
//       <div
//         className="flex-1 py-8 lg:px-8 xl:pr-14 xl:pl-0 mx-auto mb-20 md:mb-32 sm:w-[35rem] md:w-[39rem] lg:w-[50rem]"
//         ref={scrollContainerRef}
//       >
//         <Virtuoso
//           ref={virtuosoRef}
//           data={messages}
//           itemContent={(message: any) => <MessageItem message={message} />}
//           overscan={200}
//           style={{height: "100%"}}
//           onScroll={handleScroll}
//           followOutput={"auto"}
//         />
//         <div ref={messagesEndRef} />
//       </div>

//       {isButtonVisible && (
//         <button
//           className="fixed bottom-[9rem] left-1/2 transform -translate-x-1/2 bg-dark-logo-primary text-white rounded-full p-2 shadow-lg hover:scale-110 transition-transform"
//           onClick={scrollToBottom}
//         >
//           <ChevronDown />
//         </button>
//       )}
//     </>
//   );
// });

// ChatbotMessages.displayName = "ChatbotMessages";
// export default ChatbotMessages;
