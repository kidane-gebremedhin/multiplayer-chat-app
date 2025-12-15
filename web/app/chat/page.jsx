// app/chat/page.tsx
'use client';
import React, { useEffect, useMemo, useRef, useState, useContext } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import { Box, Button, List, ListItem, Divider, TextField, Stack, Typography } from '@mui/material';
import { DataGrid, GridActionsCellItem } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { UserContext } from '../contextapi/user';

import ChatModal from "../components/ChatModal";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const socket = io(API, { autoConnect: false });

export default function ChatPage() {
    const [users, setUsers] = useState([]);
    const [conversations, setConversations] = useState([]);
    const [activeConvo, setActiveConvo] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const messagesRef = useRef(null);
    const { currentUser, setCurrentUser } = useContext(UserContext)

    const [open, setOpen] = useState(false);

    const router = useRouter();

    useEffect(() => {
        if (!currentUser) {
            window.location.href = '/login';
            return;
        }
        // connect socket and identify
        socket.connect();
        socket.emit('identify', { userId: currentUser.id, username: currentUser.username, role: currentUser.role });

        socket.on('conversations:updated', async (list) => {
            setConversations(filterConversations(list));
            if (!activeConvo) return;
            await loadMessages(activeConvo.id);
        });

        socket.on('message', (msg) => {
            // If message belongs to active convo, append
            if (activeConvo && msg.conversationId === activeConvo.id) {
                setMessages((prev) => [...prev, msg]);
            }
            // refresh convos list
            // we'll rely on server's conversations:updated event
        });

        return () => {
            socket.off('conversations:updated');
            socket.off('message');
            socket.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeConvo]);

    useEffect(() => {
        fetchUsers();
        fetchConversations();
    }, []);

    async function fetchUsers() {
        const res = await axios.get(`${API}/api/users`);
        setUsers(res.data.users || []);
    }

    async function fetchConversations() {
        const res = await axios.get(`${API}/api/conversations`);
        setConversations(filterConversations(res.data.conversations || []));
    }

    async function startChat(userId) {
        const res = await axios.post(`${API}/api/conversations/start`, { userId });
        setActiveConvo(res.data.conversation);
        await loadMessages(res.data.conversation.id);
        socket.emit('join_conversation', { conversationId: res.data.conversation.id });
    }

    async function loadMessages(convoId) {
        const res = await axios.get(`${API}/api/conversations/${convoId}/messages`);
        setMessages(res.data.messages || []);
        // scroll
        setTimeout(() => {
            if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
        }, 50);
    }

    function openConversation(convo) {
        setActiveConvo(convo);
        loadMessages(convo.id);
        socket.emit('join_conversation', { conversationId: convo.id });
    }

    async function sendMessage() {
        if (!activeConvo || !text.trim()) return;
        const payload = {
            conversationId: activeConvo.id,
            senderId: currentUser.id,
            content: text.trim()
        };
        socket.emit('send_message', payload);
        setText('');
    }

    function filterConversations(conversations) {
        if (currentUser.role === 'admin') return conversations;
        const conversation = conversations.find(c => c.userId === currentUser.id);

        if (!conversation) return [];

        openConversation(conversation);
        return [conversation]
    }

    const columns = useMemo(() => [
        { field: 'id', headerName: 'ID', width: 70 },
        { field: 'username', headerName: 'Username', flex: 1 },
        {
            field: 'actions',
            headerName: 'Actions',
            type: 'actions',
            width: 140,
            getActions: (params) => [
                <GridActionsCellItem
                    key="start"
                    icon={<AddIcon />}
                    label="Start Chat"
                    onClick={() => startChat(params.row.id)}
                />
            ]
        }
    ], []);


    return (
        <Box sx={{ p: 2 }}>
            <>
                <Button variant="contained" onClick={() => setOpen(true)}>
                    Open Chat Modal
                </Button>

                <Button variant="contained" onClick={() => router.push('/floating-chat')}>
                    Open Floating Chat
                </Button>

                <ChatModal open={open} onClose={() => setOpen(false)} user={currentUser} />
            </>

            <Stack direction="row" spacing={2}>
                {/* Users */}
                <Box sx={{ flex: 1 }}>
                    <Typography variant="h5">Users</Typography>
                    <div style={{ height: 420, width: '100%' }}>
                        <DataGrid rows={users} columns={columns} pageSizeOptions={[5]} />
                    </div>
                </Box>

                {/* Conversations */}
                <Box sx={{ width: 320, borderLeft: '1px solid #eee', px: 2 }}>
                    <Typography variant="h6">Active Conversations</Typography>
                    <List>
                        {conversations.map((c) => (
                            <React.Fragment key={c.id}>
                                <ListItem button selected={activeConvo?.id === c.id} onClick={() => openConversation(c)}>
                                    <div style={{ flex: 1 }}>
                                        <strong>{c.userName || 'Unknown'}</strong>
                                        <div style={{ fontSize: 12, color: '#666' }}>{new Date(c.createdAt).toLocaleString()}</div>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                const res = axios.put(`${API}/api/conversations/${c.id}/status`, { is_active: 0 },
                                                ).then(() => {
                                                    setMessages([])
                                                    fetchConversations();
                                                });
                                            }}
                                        >
                                            Close
                                        </Button>
                                    </div>
                                </ListItem>
                                <Divider />
                            </React.Fragment>
                        ))}
                    </List>
                </Box>

                {/* Chat Panel */}
                <Box sx={{ flex: 1, borderLeft: '1px solid #eee', px: 2, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="h6">Chat</Typography>
                    {activeConvo ? (
                        <>
                            <Box sx={{ flex: 1, overflow: 'auto', my: 1 }} ref={messagesRef}>
                                {messages.map((m) => (
                                    <Box key={m.id} sx={{ mb: 1, p: 1, bgcolor: (m.senderId === currentUser.id ? '#d1ffd6' : '#f1f1f1'), borderRadius: 1, maxWidth: '80%' }}>
                                        <div style={{ fontSize: 12, color: '#555' }}>{m.senderName || 'Unknown'} • {new Date(m.createdAt).toLocaleString()}</div>
                                        <div>{m.content}</div>
                                    </Box>
                                ))}
                            </Box>

                            <Stack direction="row" spacing={1}>
                                <TextField fullWidth value={text} onChange={(e) => setText(e.target.value)} placeholder="Type message..." />
                                <Button variant="contained" onClick={sendMessage}>Send</Button>
                            </Stack>
                        </>
                    ) : (
                        <Typography variant="body2" sx={{ mt: 2 }}>Select a conversation or start chat with a user.</Typography>
                    )}
                </Box>
            </Stack>
        </Box>
    );
}
