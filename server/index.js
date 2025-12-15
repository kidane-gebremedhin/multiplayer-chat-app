// server/index.js
const express = require('express');
const http = require('http');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Server } = require('socket.io');
const db = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// REST endpoints
app.post('/login', async (req, res) => {
    try {
        const { username } = req.body;
        if (!username) return res.status(400).json({ error: 'username required' });
        const role = username === 'admin1' || username === 'admin2' ? 'admin' : 'user';
        const user = await db.createUser(username, role);
        res.json({ user });
    } catch (err) {
        console.error('login error', err);
        res.status(500).json({ error: 'internal' });
    }
});

app.get('/api/users', async (req, res) => {
    try {
        const users = await db.allUsers();
        res.json({ users });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'internal' });
    }
});

app.get('/api/conversations', async (req, res) => {
    try {
        const convos = await db.allConversations();
        res.json({ conversations: convos });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'internal' });
    }
});

app.post('/api/conversations/start', async (req, res) => {
    try {
        const { userId } = req.body;
        if (!userId) return res.status(400).json({ error: 'userId required' });
        const convo = await db.startConversationForUser(userId);
        const convos = await db.allConversations();
        io?.emit('conversations:updated', convos);
        res.json({ conversation: convo });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'internal' });
    }
});

app.get('/api/conversations/:id/messages', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const msgs = await db.getMessagesForConversation(id);
        res.json({ messages: msgs });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'internal' });
    }
});

app.put("/api/conversations/:id/status", async (req, res) => {
    const { id } = req.params;
    const { is_active } = req.body;

    db.run(
        `UPDATE conversations SET is_active = ? WHERE id = ?`,
        [is_active, id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            return res.json({ success: true });
        }
    );

    return res.status(200).json({ status: 'success' })
});

// HTTP + Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*' }
});

// sockets
io.on('connection', (socket) => {
    console.log('socket connected', socket.id);

    socket.on('identify', (payload) => {
        // payload: { userId, username, role }
        socket.data.identity = payload;
        console.log('identify:', payload);
    });

    socket.on('join_conversation', (payload) => {
        const { conversationId } = payload;
        socket.join(`convo_${conversationId}`);
        console.log(`${socket.id} joined convo_${conversationId}`);
    });

    socket.on('send_message', async (payload) => {
        try {
            const { conversationId, senderId, content } = payload;
            if (!conversationId || !content) return;
            const message = await db.addMessage(conversationId, senderId || null, content);
            // emit to room
            io.to(`convo_${conversationId}`).emit('message', message);
            // update all clients' conversation lists
            const convos = await db.allConversations();
            io.emit('conversations:updated', convos);
        } catch (err) {
            console.error('send_message error', err);
        }
    });

    socket.on('disconnect', () => {
        console.log('socket disconnected', socket.id);
    });
});

// seed and start
(async () => {
    await db.seedIfEmpty();
    const port = process.env.PORT || 4000;
    server.listen(port, () => console.log(`Server running on http://localhost:${port}`));
})();
