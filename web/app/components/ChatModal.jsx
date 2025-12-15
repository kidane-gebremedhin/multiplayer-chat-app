"use client";
import { useState, useEffect } from "react";
import { Dialog, Box, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ChatSidebar from "./ChatSidebar";
import ChatWindow from "./ChatWindow";
import io from "socket.io-client";

const socket = io("http://localhost:4000"); // backend express

export default function ChatModal({ open, onClose, user }) {
    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);

    useEffect(() => {
        if (!open) return;

        socket.emit("loadActiveConversations", user.id);

        socket.on("activeConversations", (convos) => {
            setConversations(convos);
        });

        socket.on("conversationUpdated", (updated) => {
            setConversations((prev) =>
                prev.map((c) => (c.id === updated.id ? updated : c))
            );
        });

        return () => {
            socket.off("activeConversations");
            socket.off("conversationUpdated");
        };
    }, [open]);

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            {/* Wrapper */}
            <Box display="flex" height="600px">

                {/* SIDEBAR */}
                <ChatSidebar
                    conversations={conversations}
                    onSelect={(c) => setActiveConversation(c)}
                    activeId={activeConversation?.id}
                    onRemove={(id) =>
                        setConversations((prev) => prev.filter((c) => c.id !== id))
                    }
                />

                {/* MAIN CHAT WINDOW */}
                <Box flex={1} borderLeft="1px solid #ccc">
                    <IconButton
                        onClick={onClose}
                        sx={{ position: "absolute", top: 10, right: 10 }}
                    >
                        <CloseIcon />
                    </IconButton>

                    <ChatWindow
                        conversation={activeConversation}
                        socket={socket}
                        user={user}
                    />
                </Box>
            </Box>
        </Dialog>
    );
}
