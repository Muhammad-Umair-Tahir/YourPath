// -----------------------
// Imports
// -----------------------
import {ChatbotMessageType} from "@/types";
import Cookies from "js-cookie";
import axios from "axios";
import stateStore from "@/store/zuStore";
import {getUserType} from "../components/global/constants";
import {StateType} from "@/types";

// -----------------------
// Fetching chatbot's chat history
// -----------------------
export const fetchChatHistory = async () => {
  const response = await fetch("/api/chatbot", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    next: {revalidate: 6000},
  });
  const responseMessage = await response.json();
  if (responseMessage.status === 200) {
    const normalizedMessages: ChatbotMessageType[] = responseMessage.message.flatMap(
      (entry: any) => [
        {role: "user", content: entry.prompt},
        {
          role: "PathAI",
          content: entry.gemini_response,
          visualization: entry.visualization,
        },
      ],
    );
    return normalizedMessages;
  } else if (responseMessage.status === 401) {
    Cookies.remove("serviceToken");
    setTimeout(() => location.reload(), 3000);
    return responseMessage;
  } else {
    return responseMessage;
  }
};

// -----------------------
// Sending message to chatbot
// -----------------------
export const chatbotChat = async (message: ChatbotMessageType, store: StateType) => {
  // code to check for paid users
  // const allowUser:boolean = getUserType(store,"chat");
  // console.log(`allowUser: ${JSON.stringify(allowUser)}`)
  // if (!allowUser) {
  //   const botMessage: ChatbotMessageType = {
  //     role: "PathAI",
  //     content: "You have reached your request limit",
  //   };

  //   return botMessage;
  // }
  const response = await fetch("/api/chatbot", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(message),
  });
  const responseMessage = await response.json();

  // -----------------------
  // If response is ok, formatting the response to be displayed
  // -----------------------
  if (responseMessage.status === 200) {
    const botMessage: ChatbotMessageType = {
      role: responseMessage.message.role,
      content: responseMessage.message.gemini_response,
    };

    return botMessage;
    // -----------------------
    // If token is expired
    // -----------------------
  } else if (responseMessage.status === 401) {
    Cookies.remove("serviceToken");
    setTimeout(() => location.reload(), 3000);
    const botMessage: ChatbotMessageType = {
      role: "PathAI",
      content: "Session expired. Logging you in again.",
    }; // Return a fallback message
    return botMessage;
  } else if (responseMessage.status === 429) {
    const botMessage: ChatbotMessageType = {
      role: "PathAI",
      content: "Resource Exhausted!. Please try after some time",
    }; // Return a fallback message
    return botMessage;
  }
  // -----------------------
  // In case of an error occurs
  // -----------------------
  else {
    const botMessage: ChatbotMessageType = {
      role: "PathAI",
      content: "Please Try Sending Message Again",
    };

    return botMessage;
  }
};

// -----------------------
// Generating visualization
// -----------------------

export const visualizer = async (store: StateType) => {
  // code to check for paid users
  // const allowUser:boolean = getUserType(store,"visualize");
  // console.log(`allowUser visual: ${JSON.stringify(allowUser)}`)
  // if (!allowUser) {
  //   const botMessage: ChatbotMessageType = {
  //     role: "PathAI",
  //     content: "You have reached your request limit",
  //   };

  //   return botMessage;
  // }
  const resp = await axios.get("/api/visualize");

  if (resp.status === 200) {
    const botMessage: ChatbotMessageType = {
      role: "PathAI",
      visualization: resp.data.message,
    };
    return botMessage;
  } else if (resp.status === 401) {
    Cookies.remove("serviceToken");
    setTimeout(() => location.reload(), 6000);
    const botMessage: ChatbotMessageType = {
      role: "PathAI",
      content: "Session expired. Logging you in again.",
    }; // Return a fallback message
    return botMessage;
  } else if (resp.status === 429) {
    const botMessage: ChatbotMessageType = {
      role: "PathAI",
      content: "Resource Exhausted!. Please try after some time",
    }; // Return a fallback message
    return botMessage;
  } else {
    const botMessage: ChatbotMessageType = {
      role: "PathAI",
      content: "Please Try Generating Visualization Again",
    };

    return botMessage;
  }
};
interface MeaningFetchType {
  message: string;
  status: number;
}

// -----------------------
// Fetching meaning
// -----------------------
export const meaningFetcher = async (word: string): Promise<MeaningFetchType> => {
  try {
    const resp = await axios.post(
      "/api/visualize",
      {
        text: word,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
    return {message: resp.data.message.definition, status: resp.status};
  } catch (error) {
    return {message: error as string, status: 500};
  }
};

export const clearChat = async () => {
  try {
    const resp = await fetch("/api/chatbot", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (resp.status === 200) {
      return {message: "Chat history cleared", status: resp.status};
    }
  } catch (error) {
    return {message: error, status: 500};
  }
};
