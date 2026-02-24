// frontend/src/context/SocketContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';

const SocketContext = createContext(null);

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error('useSocket must be used within SocketProvider');
    }
    return context;
};

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        // Ensure socket connects to server root (remove any /api suffix)
        const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        const socketUrl = process.env.REACT_APP_SOCKET_URL || apiUrl.replace(/\/api\/?$/i, '');

        const socketInstance = io(socketUrl, {
            transports: ['websocket', 'polling']
        });

        socketInstance.on('connect', () => {
            console.log('✅ Socket connected');
            setConnected(true);
        });

        socketInstance.on('disconnect', () => {
            console.log('❌ Socket disconnected');
            setConnected(false);
        });

        setSocket(socketInstance);

        return () => {
            socketInstance.disconnect();
        };
    }, []);

    return (
        <SocketContext.Provider value={{ socket, connected }}>
            {children}
        </SocketContext.Provider>
    );
};