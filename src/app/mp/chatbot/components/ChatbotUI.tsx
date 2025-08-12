// ------------------------
// Imports
// ------------------------
"use client";
import { Suspense } from "react";
import ChatHistoryModal from "../../components/Modal/ChatHistoryModal";
import { useMainAppStore } from "../../store/mainAppStore";
// import {useState} from "react";
import ChatBotChat from "./ChatBotChat";
// import ChatBotChat from "./ChatBotChat";
// import NewUserModal from "../../components/Modal/NewUserModal";

const ChatbotUI = () => {
  // const [newUser, checkNewUser] = useState<boolean>(true);
  const { showChatHistory, setShowChatHistory } = useMainAppStore();

  return (
    <>
      <div id='chatbot-ui' className="grid h-screen bg-white">
       <Suspense fallback={<div>Loading...</div>}>
       <ChatBotChat />
       </Suspense> 
        {/* {!newUser ? <ChatBotChat /> : <NewUserModal checkNewUser={checkNewUser} />} */}
        {/* <ChatBotChat /> */}
        {showChatHistory && <ChatHistoryModal setShowChatHistory={setShowChatHistory} />}
      </div>
    </>
  );
};
export default ChatbotUI;
