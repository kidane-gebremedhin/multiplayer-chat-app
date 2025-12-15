"use client";

import { useState } from "react";
import {
    Box,
    IconButton,
    Paper,
    Typography,
    List,
    ListItem,
    ListItemText,
    Divider,
    TextField,
    Button,
} from "@mui/material";

import ChatIcon from "@mui/icons-material/Chat";
import CloseIcon from "@mui/icons-material/Close";

export default function FloatingChatBox({
    conversations = [],
    onSelectConversation,
    selectedConversation,
    messages = [],
    onSendMessage,
}) {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState("");

    return (
        <>
            {/* Floating Chat Button */}
            {!open && (
                <IconButton
                    onClick={() => setOpen(true)}
                    sx={{
                        position: "fixed",
                        bottom: 24,
                        right: 24,
                        width: 60,
                        height: 60,
                        borderRadius: "50%",
                        background: "primary.main",
                        color: "#fff",
                        boxShadow: 4,
                        "&:hover": { background: "primary.dark" },
                        zIndex: 9999,
                    }}
                >
                    <ChatIcon fontSize="large" />
                </IconButton>
            )}

            {/* Floating Chatbox */}
            {open && (
                <Paper
                    elevation={6}
                    sx={{
                        position: "fixed",
                        bottom: 24,
                        right: 24,
                        width: 520,
                        height: 600,
                        borderRadius: 3,
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                        zIndex: 9999,
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            px: 2,
                            py: 1.5,
                            borderBottom: "1px solid #ddd",
                            background: "#fafafa",
                        }}
                    >
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Conversations
                        </Typography>

                        <IconButton onClick={() => setOpen(false)}>
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    {/* Layout: Sidebar + Chat Panel */}
                    <Box sx={{ display: "flex", flex: 1 }}>
                        {/* Sidebar */}
                        <Box
                            sx={{
                                width: 160,
                                borderRight: "1px solid #eee",
                                background: "#f5f5f5",
                                overflowY: "auto",
                            }}
                        >
                            <List dense>
                                {conversations.map((c) => (
                                    <ListItem
                                        key={c.id}
                                        button
                                        onClick={() => onSelectConversation(c)}
                                        sx={{
                                            background:
                                                selectedConversation?.id === c.id
                                                    ? "rgba(0,0,0,0.08)"
                                                    : "transparent",
                                        }}
                                    >
                                        <ListItemText
                                            primary={c.userName}
                                            primaryTypographyProps={{ fontSize: 14 }}
                                        />
                                    </ListItem>
                                ))}
                            </List>
                        </Box>

                        {/* Chat Panel */}
                        <Box
                            sx={{
                                flex: 1,
                                display: "flex",
                                flexDirection: "column",
                                background: "#fff",
                            }}
                        >
                            {/* If nothing selected */}
                            {!selectedConversation && (
                                <Box sx={{ p: 3 }}>
                                    <Typography>Select a conversation</Typography>
                                </Box>
                            )}

                            {/* Messages */}
                            {selectedConversation && (
                                <>
                                    <Box
                                        sx={{
                                            flex: 1,
                                            p: 2,
                                            overflowY: "auto",
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: 1,
                                            background: "#fafafa",
                                        }}
                                    >
                                        {messages.map((m, i) => (
                                            <Box
                                                key={i}
                                                sx={{
                                                    alignSelf:
                                                        m.sender === "admin" ? "flex-end" : "flex-start",
                                                    background:
                                                        m.sender === "admin"
                                                            ? "primary.main"
                                                            : "grey.300",
                                                    color: m.sender === "admin" ? "#fff" : "#000",
                                                    px: 1.5,
                                                    py: 1,
                                                    borderRadius: 2,
                                                    maxWidth: "70%",
                                                }}
                                            >
                                                {m.text}
                                            </Box>
                                        ))}
                                    </Box>

                                    {/* Input Row */}
                                    <Box
                                        sx={{
                                            display: "flex",
                                            gap: 1,
                                            p: 1.5,
                                            borderTop: "1px solid #ddd",
                                            background: "#fff",
                                        }}
                                    >
                                        <TextField
                                            fullWidth
                                            size="small"
                                            placeholder="Type a message…"
                                            value={input}
                                            onChange={(e) => setInput(e.target.value)}
                                        />

                                        <Button
                                            variant="contained"
                                            onClick={() => {
                                                onSendMessage(input);
                                                setInput("");
                                            }}
                                        >
                                            Send
                                        </Button>
                                    </Box>
                                </>
                            )}
                        </Box>
                    </Box>
                </Paper>
            )}
        </>
    );
}
