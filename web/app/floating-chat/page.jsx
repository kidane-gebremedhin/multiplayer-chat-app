"use client";
import { useState } from "react";
import FloatingChatBox from "../components/FloatingChatBox";

export default function Page() {
    const [selected, setSelected] = useState(null);

    const conversations = [
        { id: 1, userName: "John" },
        { id: 2, userName: "Sarah" },
    ];

    const messages = selected
        ? [
            { sender: "user", text: "Hello!" },
            { sender: "admin", text: "How can I help you?" },
        ]
        : [];

    return (
        <FloatingChatBox
            conversations={conversations}
            selectedConversation={selected}
            messages={messages}
            onSelectConversation={(c) => setSelected(c)}
            onSendMessage={(msg) => console.log("SEND:", msg)}
        />
    );
}
