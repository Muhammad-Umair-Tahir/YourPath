// ------------------------
// Imports
// ------------------------
"use client";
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
      <div id='chatbot-ui' className="grid h-screen border border-red-500 bg-back-white">
        <ChatBotChat />
        {/* {!newUser ? <ChatBotChat /> : <NewUserModal checkNewUser={checkNewUser} />} */}
        {/* <ChatBotChat /> */}
        {showChatHistory && <ChatHistoryModal setShowChatHistory={setShowChatHistory} />}
      </div>
    </>
  );
};
export default ChatbotUI;
