export const events = {
  CONNECT: "connect",
  CONNECT_ERROR: "connect_error",
  RECONNECT: "reconnect",
  DISCONNECT: "disconnect",
  JOIN_ROOM: "join_room",
  USER_MESSAGE: "user_message",
  YourPath_CHUNK: "pathai_chunk",
  GENERATION_COMPLETE: "generation_complete",
  THINKING_START: "thinking_start",
  THINKING_END: "thinking_end",
  QUIZ_ARTIFACT_GENERATED: "quiz_artifact_generated",
  FLASHCARD_ARTIFACT_GENERATED: "flashcards_artifact_generated",
  SUBMIT_QUIZ: "submit_quiz",
  STOP_GENERATION: "stop_generation",
  ERROR: "error",
  // Visualization pipeline events
  VISUALIZATION_STATUS_UPDATE: "visualization_status_update",
  VIDEO_ARTIFACT_GENERATED: "video_artifact_generated",
  // Storybook pipeline events
  STORYBOOK_STATUS_UPDATE: "storybook_status_update",
  STORYBOOK_RESULT: "storybook_artifact_generated",
  TEXTBOOK_ARTIFACT_GENERATED: "textbook_artifact_generated",
};