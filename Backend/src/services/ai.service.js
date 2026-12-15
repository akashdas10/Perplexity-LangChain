import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage, AIMessage, tool, createAgent } from "langchain"
import * as z from "zod"
import { searchInternet } from "./internet.service.js"

const geminiModel = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY
});

const searchInternetTool = tool(
    searchInternet,
    {
        name: "searchInternet",
        description: "Use this tool to get the latest information from the internet.",
        schema: z.object({
            query: z.string().describe("The search query to look up on the internet.")
        })
    }
)

const agent = createAgent({
    model: geminiModel,
    tools: [ searchInternetTool ],
})

export async function generateResponse(messages) {
    console.log(messages)

    const currentDate = new Date().toISOString().slice(0, 10)

    const response = await agent.invoke({
        messages: [
            new SystemMessage(`
                You are a helpful, precise assistant. Today's date is ${currentDate} (UTC).
                For questions about current or recent events, latest information, changing facts, or events that may have happened after your training data, you MUST call the "searchInternet" tool before answering. This includes asking who won a recent or currently scheduled event: search for the result rather than assuming it has not happened.
                Use the search results as the source of truth for time-sensitive answers. If the results are inconclusive or conflicting, say so instead of guessing.                 Include relevant source links in Markdown format, for example [Source title](https://example.com), using the actual URLs returned by search. Do not output source URLs as plain text.
                For stable, timeless questions, answer directly without searching. Never invent search results or source links. If you don't know the answer, say you don't know.
            `),
            ...(messages.map(msg => {
                if (msg.role == "user") {
                    return new HumanMessage(msg.content)
                } else if (msg.role == "ai") {
                    return new AIMessage(msg.content)
                }
            })) ]
    });

    return response.messages[ response.messages.length - 1 ].text;

}

export async function generateChatTitle(messages) {
    const response = await geminiModel.invoke([
        new SystemMessage(`
            You are a helpful assistant that generates concise and descriptive titles for chat conversations.
            
            User will provide you with the first message of a chat conversation, and you will generate a title that captures the essence of the conversation in 2-4 words. The title should be clear, relevant, and engaging, giving users a quick understanding of the chat's topic.    
        `),
        new HumanMessage(`
            Generate a title for a chat conversation based on the following first message:
            "${messages}"
            `)
    ])
    return response.text
}