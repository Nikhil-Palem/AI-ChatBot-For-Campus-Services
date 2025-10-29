import dialogflow from "@google-cloud/dialogflow";
import { v4 as uuid } from "uuid";

const projectId = process.env.GOOGLE_PROJECT_ID;

const sessionClient = new dialogflow.SessionsClient({
  credentials: {
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  },
});

export const sendToDialogflow = async (text, sessionId = uuid()) => {
  const sessionPath = sessionClient.projectAgentSessionPath(projectId, sessionId);

  const request = {
    session: sessionPath,
    queryInput: {
      text: {
        text,
        languageCode: "en",
      },
    },
  };

  const [response] = await sessionClient.detectIntent(request);
  const result = response.queryResult;

  return {
    intent: result.intent.displayName,
    parameters: result.parameters?.fields || {},
    responseText: result.fulfillmentText || "Sorry, I didn’t understand that.",
  };
};
