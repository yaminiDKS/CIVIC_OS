'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMockData } from '@/context/MockDataContext'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Share2 } from 'lucide-react'

export default function LoginPage() {
    const router = useRouter()
    const { login } = useMockData()
    const [phoneNumber, setPhoneNumber] = useState('')
    const [otp, setOtp] = useState('')
    const [showOtp, setShowOtp] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const handleSendOtp = (e: React.FormEvent) => {
        e.preventDefault()
        if (phoneNumber.length < 10) return
        setIsLoading(true)
        setTimeout(() => {
            setShowOtp(true)
            setIsLoading(false)
        }, 1000)
    }

    const handleVerifyOtp = (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setTimeout(() => {
            // Mock verification
            const mockOtps: Record<string, string> = {
                '9876543210': '1234',
                '8888888888': '5678'
            }

            const isValid = !mockOtps[phoneNumber] || mockOtps[phoneNumber] === otp;

            if (!isValid) {
                alert('Invalid OTP for this test account')
                setIsLoading(false)
                return
            }

            if (phoneNumber === '0000000000') { // Admin backdoor for demo
                login('admin', 'admin')
                router.push('/admin')
            } else {
                login(phoneNumber)
                // Log the login
                fetch('/api/log/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ phone: phoneNumber, role: 'citizen' }),
                }).catch(err => console.error("Logging failed", err));

                router.push('/dashboard')
            }
        }, 800)
    }

    const handleGuestLogin = () => {
        login('guest', 'guest')
        router.push('/dashboard')
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="w-full max-w-sm bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden border border-white/50">
                <div className="p-8">
                    <div className="flex justify-center mb-6">
                        <div className="w-16 h-16 bg-primary rounded-2xl shadow-lg shadow-blue-500/30 flex items-center justify-center transform rotate-3">
                            <Share2 className="text-white w-8 h-8" />
                        </div>
                    </div>

                    <h1 className="text-3xl font-extrabold text-center text-slate-900 mb-2 tracking-tight">
                        CivicOS
                    </h1>
                    <p className="text-center text-slate-600 mb-8 font-medium">
                        National Civic Intelligence Grid
                    </p>

                    {!showOtp ? (
                        <form onSubmit={handleSendOtp} className="space-y-5">
                            <Input
                                id="phone"
                                type="tel"
                                label="Mobile Number"
                                placeholder="Enter 10-digit number"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                required
                                pattern="[0-9]{10}"
                                className="bg-gray-50"
                            />
                            <Button type="submit" fullWidth size="lg" disabled={isLoading || phoneNumber.length < 10}>
                                {isLoading ? 'Sending...' : 'Send OTP'}
                            </Button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyOtp} className="space-y-5">
                            <div className="text-center mb-4">
                                <p className="text-sm text-slate-600 font-medium">OTP sent to {phoneNumber}</p>
                                <button
                                    type="button"
                                    onClick={() => setShowOtp(false)}
                                    className="text-xs text-primary hover:underline font-bold mt-1"
                                >
                                    Change Number
                                </button>
                            </div>
                            <Input
                                id="otp"
                                type="text"
                                label="Enter OTP"
                                placeholder="1234"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                required
                                className="text-center text-2xl tracking-widest font-mono"
                            />
                            <Button type="submit" fullWidth size="lg" disabled={isLoading || otp.length < 4}>
                                {isLoading ? 'Verifying...' : 'Verify & Proceed'}
                            </Button>
                        </form>
                    )}

                    {/* Testing Hints */}
                    <div className="mt-6 p-4 bg-blue-50/50 rounded-xl border border-blue-100/50">
                        <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-2">Test Accounts</p>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-xs">
                                <span className="font-medium text-slate-500">User 1: 9876543210</span>
                                <span className="bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-mono font-bold">1234</span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="font-medium text-slate-500">User 2: 8888888888</span>
                                <span className="bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-mono font-bold">{`5678`}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="font-medium text-slate-500">Admin: 0000000000</span>
                                <span className="bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-mono font-bold">Any</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <Button
                            variant="ghost"
                            fullWidth
                            onClick={handleGuestLogin}
                            className="text-slate-500 hover:text-slate-900"
                        >
                            Continue as Guest
                        </Button>
                    </div>
                </div>
                <div className="bg-slate-50 p-4 text-center text-xs font-semibold text-slate-400 border-t border-slate-100">
                    Powered by CivicOS Intelligence
                </div>
            </div>
        </div>
    )
}
