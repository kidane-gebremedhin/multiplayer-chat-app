// app/page.tsx
'use client';
import { useContext, useEffect } from 'react';
import { UserContext } from './contextapi/user'

export default function Home() {
    const { currentUser, setCurrentUser } = useContext(UserContext)
    useEffect(() => {
        if (currentUser) {
            window.location.href = '/chat';
        } else {
            window.location.href = '/login';
        }
    }, [currentUser]);
    return null;
}
