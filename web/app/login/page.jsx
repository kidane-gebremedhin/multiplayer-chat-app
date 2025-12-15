// app/login/page.tsx
'use client';
import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { UserContext } from '../contextapi/user';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function LoginPage() {
    const router = useRouter();

    const [username, setUsername] = useState('admin1');
    const { currentUser, setCurrentUser } = useContext(UserContext)

    async function handleLogin() {
        if (!username.trim()) return;
        try {
            const res = await axios.post(`${API}/login`, { username: username.trim() });
            const user = res.data.user;
            setCurrentUser(user);
            router.push('/chat');
        } catch (e) {
            console.log('errrrrr')
            console.log(e)
        }
    }

    return (
        <div style={{ padding: 24 }}>
            <h2>Login (mock)</h2>
            <div style={{ marginBottom: 12 }}>
                <input value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            <button onClick={handleLogin}>Login</button>
            <p style={{ marginTop: 12 }}>
                Use <b>admin1</b> or <b>admin2</b> for admin; any other username is a normal user.
            </p>
        </div>
    );
}
