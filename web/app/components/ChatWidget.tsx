"use client";
import { useState } from "react";
import {
    Box,
    Drawer,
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

export default function ChatWidget({ conversations, onSelectConversation }) {
    const [open, setOpen] = useState(false);

    return (
        <>
            {/* Floating toggle button */}
            <IconButton
                onClick={() => setOpen(true)}
                sx={{
                    position: "fixed",
                    bottom: 24,
                    right: 24,
                    background: "primary.main",
                    color: "#fff",
                    width: 60,
                    height: 60,
                    boxShadow: 3,
                    "&:hover": { background: "primary.dark" },
                }}
            >
                <ChatIcon fontSize="large" />
            </IconButton>

            {/* Chat Drawer */}
            <Drawer
                anchor="right"
                open={open}
                onClose={() => setOpen(false)}
                PaperProps={{
                    sx: {
                        width: 380,
                        background: "#f7f8fa",
                        height: "80vh",
                        bottom: 0,
                        right: 0,
                        borderRadius: "12px 12px 0 0",
                        overflow: "hidden",
                    },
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
                        background: "#fff",
                        borderBottom: "1px solid #ddd",
                    }}
                >
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Active Conversations
                    </Typography>

                    <IconButton size="small" onClick={() => setOpen(false)}>
                        <CloseIcon />
                    </IconButton>
                </Box>

                {/* Sidebar + Chat Area Layout */}
                <Box sx={{ display: "flex", height: "100%" }}>
                    {/* Left Sidebar */}
                    <Paper
                        elevation={0}
                        sx={{
                            width: 130,
                            borderRight: "1px solid #ddd",
                            background: "#fff",
                            overflowY: "auto",
                        }}
                    >
                        <List dense>
                            {conversations.map((c) => (
                                <ListItem
                                    key={c.id}
                                    button
                                    onClick={() => onSelectConversation(c)}
                                >
                                    <ListItemText
                                        primary={c.userName}
                                        primaryTypographyProps={{ fontSize: 14 }}
                                    />
                                </ListItem>
                            ))}
                        </List>
                    </Paper>

                    {/* Main Chat Panel */}
                    <Box
                        sx={{
                            flex: 1,
                            p: 2,
                            display: "flex",
                            flexDirection: "column",
                        }}
                    >
                        <Typography variant="subtitle1" sx={{ mb: 1 }}>
                            Select a conversation
                        </Typography>

                        {/* Messages list */}
                        <Box
                            sx={{
                                flex: 1,
                                background: "#fff",
                                borderRadius: 2,
                                p: 1,
                                mb: 1,
                                overflowY: "auto",
                            }}
                        >
                            {/* Chat messages will go here */}
                        </Box>

                        {/* Message input */}
                        <Box sx={{ display: "flex", gap: 1 }}>
                            <TextField
                                fullWidth
                                size="small"
                                placeholder="Type a message..."
                            />
                            <Button variant="contained">Send</Button>
                        </Box>
                    </Box>
                </Box>
            </Drawer>
        </>
    );
}
