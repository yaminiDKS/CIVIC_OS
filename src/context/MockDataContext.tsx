'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

// Types
export type UserRole = 'citizen' | 'admin' | 'guest'

export interface User {
    id: string
    phone: string
    role: UserRole
    points: number
    streak: number
    goodDeeds: GoodDeed[]
}

export interface Ticket {
    id: string
    image: string
    type: 'pothole' | 'garbage' | 'street_light' | 'other'
    severity: 1 | 2 | 3 | 4 | 5
    status: 'triage' | 'assigned' | 'wip' | 'resolved' | 'rejected'
    timestamp: string
    location: string
    description: string
    userId: string
    proofOfFix?: string
}

export interface GoodDeed {
    id: string
    image: string
    description: string
    timestamp: string
    status: 'pending' | 'verified' | 'rejected'
}

interface MockDataContextType {
    currentUser: User | null
    tickets: Ticket[]
    login: (phone: string, role?: UserRole) => void
    logout: () => void
    addTicket: (ticket: Omit<Ticket, 'id' | 'timestamp' | 'status'>) => void
    updateTicketStatus: (id: string, status: Ticket['status'], proof?: string) => void
    deleteTicket: (id: string) => void
    addGoodDeed: (deed: Omit<GoodDeed, 'id' | 'timestamp' | 'status'>, pointsAwarded?: number) => void
}

const MockDataContext = createContext<MockDataContextType | undefined>(undefined)

const MOCK_USERS: Record<string, User> = {
    '9876543210': {
        id: 'user-1',
        phone: '9876543210',
        role: 'citizen',
        points: 120,
        streak: 5,
        goodDeeds: []
    },
    '8888888888': {
        id: 'user-2',
        phone: '8888888888',
        role: 'citizen',
        points: 450,
        streak: 12,
        goodDeeds: []
    }
}

const MOCK_ADMIN: User = {
    id: 'admin-1',
    phone: 'admin',
    role: 'admin',
    points: 0,
    streak: 0,
    goodDeeds: []
}

export function MockDataProvider({ children }: { children: ReactNode }) {
    const [currentUser, setCurrentUser] = useState<User | null>(null)
    const [tickets, setTickets] = useState<Ticket[]>([])

    // Load data from local storage on mount
    useEffect(() => {
        const savedTickets = localStorage.getItem('civicos_tickets')
        if (savedTickets) {
            setTickets(JSON.parse(savedTickets))
        }

        const savedUser = localStorage.getItem('civicos_user')
        if (savedUser) {
            setCurrentUser(JSON.parse(savedUser))
        }
    }, [])

    // Save tickets to local storage on change
    useEffect(() => {
        localStorage.setItem('civicos_tickets', JSON.stringify(tickets))
    }, [tickets])

    // Save user to local storage on change
    useEffect(() => {
        if (currentUser) {
            localStorage.setItem('civicos_user', JSON.stringify(currentUser))
        } else {
            localStorage.removeItem('civicos_user')
        }
    }, [currentUser])

    const login = (phone: string, role: UserRole = 'citizen') => {
        let user: User;
        if (phone === 'admin') {
            user = MOCK_ADMIN
        } else if (MOCK_USERS[phone]) {
            user = MOCK_USERS[phone]
        } else if (role === 'guest') {
            user = { id: 'guest', role: 'guest', phone: 'guest', points: 0, streak: 0, goodDeeds: [] }
        } else {
            user = {
                id: `user-${Math.random().toString(36).substr(2, 5)}`,
                phone,
                role: 'citizen',
                points: 0,
                streak: 0,
                goodDeeds: []
            }
        }
        setCurrentUser(user)
    }

    const logout = () => {
        setCurrentUser(null)
    }

    const addTicket = (ticketData: Omit<Ticket, 'id' | 'timestamp' | 'status'>) => {
        const newTicket: Ticket = {
            ...ticketData,
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toISOString(),
            status: 'triage',
        }
        setTickets((prev) => [newTicket, ...prev])

        if (currentUser && currentUser.role !== 'guest') {
            setCurrentUser(prev => prev ? { ...prev, points: prev.points + 10 } : null)
        }
    }

    const updateTicketStatus = (id: string, status: Ticket['status'], proof?: string) => {
        setTickets((prev) =>
            prev.map((t) => (t.id === id ? { ...t, status, proofOfFix: proof } : t))
        )
    }

    const deleteTicket = (id: string) => {
        setTickets((prev) => prev.filter((t) => t.id !== id))
    }

    const addGoodDeed = (deedData: Omit<GoodDeed, 'id' | 'timestamp' | 'status'>, pointsAwarded: number = 50) => {
        const newDeed: GoodDeed = {
            ...deedData,
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toISOString(),
            status: 'verified',
        }

        setCurrentUser(prev => {
            if (!prev) return null;
            return {
                ...prev,
                points: prev.points + pointsAwarded,
                goodDeeds: [newDeed, ...(prev.goodDeeds || [])]
            }
        })
    }

    return (
        <MockDataContext.Provider
            value={{
                currentUser,
                tickets,
                login,
                logout,
                addTicket,
                updateTicketStatus,
                deleteTicket,
                addGoodDeed
            }}
        >
            {children}
        </MockDataContext.Provider>
    )
}

export function useMockData() {
    const context = useContext(MockDataContext)
    if (context === undefined) {
        throw new Error('useMockData must be used within a MockDataProvider')
    }
    return context
}
