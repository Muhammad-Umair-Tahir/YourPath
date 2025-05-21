"use client";
import AgentButton from "../../components/Buttons/agentButton";
import {agents} from "../../components/global/constants";
// import ChatbotInputField from "./ChatbotInput";
import {useChatbotStore} from "../../store/chatbotStore";
// import {createChatbotChat} from "../../mpHandler/chatbotChatHandler";
// import {socket} from "@/lib/socketClient";
// import Cookies from "js-cookie";
// import {useEffect} from "react";
const NewChat = () => {
  const {agentName, sessionID, setAgentName, setSessionID, setMessages, setFetchChat} =
    useChatbotStore();
  //   const token = Cookies.get("serviceToken");
  //   useEffect(() => {
  //   const createChat = async () => {
  //     if (!sessionID) {
  //       const session = await createChatbotChat();
  //       setMessages([]);
  //       setSessionID(session.message);
  //       setFetchChat(true);

  //       socket.emit("join_room", {
  //         user_id: token,
  //         chat_id: session.message,
  //       });
  //     }
  //   };
  //   createChat();
  // }, [sessionID]); // add sessionID as dependency

  return (
    <div className="h-screen mx-auto text-center w-full grid items-center justify-center text-dark-custom-dark-blue dark:text-white">
      <div className="intro">
        <div className="heading">
          <h1 className="text-3xl">Welcome to PathAI</h1>
          <p>Connect with our AI-powered chatbot to get personalized guidance and support.</p>
        </div>
        <div className="agents">
          <ul className="grid grid-cols-2 sm:flex items-center justify-center m-4 gap-4">
            {agents.map((link, index) => (
              <li key={index} className="flex items-center gap-2">
                <AgentButton
                  title={link.title}
                  icon={<link.icon />}
                  desc={link.desc}
                  active={agentName === link.title}
                  onClick={() => setAgentName(link.title)}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default NewChat;
