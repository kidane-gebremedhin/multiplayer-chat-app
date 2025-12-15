"use client";
import { useState } from "react";
import { Box, TextField, IconButton } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";

export default function ChatMessageInput({ conversationId, socket, user }) {
    const [value, setValue] = useState("");

    const sendMessage = () => {
        if (!value.trim()) return;

        socket.emit("sendMessage", {
            conversationId,
            senderId: user.id,
            message: value,
        });

        setValue("");
    };

    return (
        <Box p={1.5} display="flex" gap={1}>
            <TextField
                fullWidth
                size="small"
                placeholder="Type a message..."
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <IconButton onClick={sendMessage}>
                <SendIcon />
            </IconButton>
        </Box>
    );
}
