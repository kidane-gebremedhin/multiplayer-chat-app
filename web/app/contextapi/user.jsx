'use client';

import { createContext, useState } from 'react'

export const UserContext = createContext(null);

export function UserProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);

    const value = {
        currentUser,
        setCurrentUser
    }

    return <UserContext.Provider value={value}>
        {children}
    </UserContext.Provider>
}