import { initializeSocketConnection } from "../service/chat.socket";
import { sendMessage, getChats, getMessages } from "../service/chat.api";
import { setChats, setCurrentChatId, setError, setLoading, createNewChat, addNewMessage, addMessages } from "../chat.slice";
import { useDispatch } from "react-redux";
import { useCallback } from "react";


export const useChat = () => {

    const dispatch = useDispatch()

    const handleSendMessage = useCallback(async ({ message, chatId }) => {
        dispatch(setLoading(true))
        try {
            const data = await sendMessage({ message, chatId })
            const { chat, aiMessage } = data
            if (!chatId) {
                dispatch(createNewChat({
                    chatId: chat._id,
                    title: chat.title,
                }))
            }
            dispatch(addNewMessage({
                chatId: chatId || chat._id,
                content: message,
                role: "user",
            }))
            dispatch(addNewMessage({
                chatId: chatId || chat._id,
                content: aiMessage.content,
                role: aiMessage.role,
            }))
            dispatch(setCurrentChatId(chat._id))
            return true
        } catch (error) {
            dispatch(setError(error.response?.data?.message || "Unable to send your message. Please try again."))
            return false
        } finally {
            dispatch(setLoading(false))
        }
    }, [dispatch])

    const handleGetChats = useCallback(async () => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const { chats } = await getChats()
            dispatch(setChats(chats.reduce((acc, chat) => {
                acc[chat._id] = {
                    id: chat._id,
                    title: chat.title,
                    messages: [],
                    lastUpdated: chat.updatedAt,
                }
                return acc
            }, {})))

            if (chats.length > 0) {
                const chatId = chats[0]._id
                const { messages } = await getMessages(chatId)
                dispatch(addMessages({
                    chatId,
                    messages: messages.map((message) => ({
                        id: message._id,
                        content: message.content,
                        role: message.role,
                    })),
                }))
                dispatch(setCurrentChatId(chatId))
            } else {
                dispatch(setCurrentChatId(null))
            }
        } catch (error) {
            dispatch(setError(error.response?.data?.message || "Unable to load your chats. Please try again."))
        } finally {
            dispatch(setLoading(false))
        }
    }, [dispatch])

    const handleOpenChat = useCallback(async (chatId, chats) => {
        dispatch(setError(null))
        try {
            if (chats[chatId]?.messages.length === 0) {
                const { messages } = await getMessages(chatId)
                dispatch(addMessages({
                    chatId,
                    messages: messages.map((message) => ({
                        id: message._id,
                        content: message.content,
                        role: message.role,
                    })),
                }))
            }
            dispatch(setCurrentChatId(chatId))
        } catch (error) {
            dispatch(setError(error.response?.data?.message || "Unable to open this chat. Please try again."))
        }
    }, [dispatch])

    return {
        initializeSocketConnection,
        handleSendMessage,
        handleGetChats,
        handleOpenChat
    }

}