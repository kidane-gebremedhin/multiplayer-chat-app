"use client";
import { useEffect, useState, useRef } from "react";
import { Box, Typography, Divider } from "@mui/material";
import ChatMessageInput from "./ChatMessageInput";

export default function ChatWindow({ conversation, socket, user }) {
    const [messages, setMessages] = useState([]);
    const bottomRef = useRef();

    useEffect(() => {
        if (!conversation) return;

        socket.emit("loadMessages", conversation.id);

        socket.on("messagesLoaded", (msgs) => {
            setMessages(msgs);
            scrollDown();
        });

        socket.on("newMessage", (msg) => {
            setMessages((prev) => [...prev, msg]);
            scrollDown();
        });

        return () => {
            socket.off("messagesLoaded");
            socket.off("newMessage");
        };
    }, [conversation]);

    const scrollDown = () => {
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    };

    if (!conversation)
        return (
            <Box p={3}>
                <Typography>Select a conversation</Typography>
            </Box>
        );

    return (
        <Box display="flex" flexDirection="column" height="100%">
            {/* Header */}
            <Box p={2}>
                <Typography variant="h6">{conversation.username}</Typography>
            </Box>
            <Divider />

            {/* Messages */}
            <Box flex={1} p={2} overflow="auto">
                {messages.map((m) => (
                    <Box
                        key={m.id}
                        textAlign={m.senderId === user.id ? "right" : "left"}
                        mb={1}
                    >
                        <Box
                            component="span"
                            p={1.2}
                            borderRadius={2}
                            bgcolor={m.senderId === user.id ? "#d1eaff" : "#eee"}
                            display="inline-block"
                        >
                            {m.message}
                        </Box>
                    </Box>
                ))}

                <div ref={bottomRef}></div>
            </Box>

            <Divider />
            <ChatMessageInput
                conversationId={conversation.id}
                socket={socket}
                user={user}
            />
        </Box>
    );
}
