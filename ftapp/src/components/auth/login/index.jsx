import React, { useState } from 'react'
import { Navigate, Link, useNavigate } from 'react-router-dom'
import { doSignInWithEmailAndPassword, doSignInWithGoogle } from '../../firebase/auth'
import { useAuth } from '../../contexts/authContext'
import ErrorModal from '../../ErrorModal'

export default function Login() {
    const { userLoggedIn } = useAuth()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isSigningIn, setIsSigningIn] = useState(false)
    const [errorModal, setErrorModal] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const navigate = useNavigate()

    const handleCloseModal = () => {
        setErrorModal(false)
        navigate('/')
    }

    const onSubmit = async (e) => {
        e.preventDefault()

        try {
            if (!isSigningIn) {
                setIsSigningIn(true)
                await doSignInWithEmailAndPassword(email, password)
            }
        } catch {
            setErrorMessage('Wrong email or password! Try again')
            setErrorModal(true)
            setIsSigningIn(false)
        }
    }

    const onGoogleSignIn = (e) => {
        e.preventDefault()
        if (!isSigningIn) {
            setIsSigningIn(true)
            doSignInWithGoogle().catch(() => setIsSigningIn(false))
        }
    }

    return (
        <div>
            {userLoggedIn && <Navigate to="/home" replace />}

            <main className="w-full h-screen flex justify-center items-center bg-[#2E2E3A]">
                <div className="w-96 p-6 rounded-2xl shadow-2xl border border-[#3d3d4a] bg-[#2E2E3A]/90 backdrop-blur-md space-y-6">

                    {/* Title */}
                    <div className="text-center">
                        <h3 className="text-[#BBB8B2] text-2xl font-bold tracking-wide">
                            Login to Your Account
                        </h3>
                    </div>

                    {/* Form */}
                    <form onSubmit={onSubmit} className="space-y-5">

                        {/* Email */}
                        <div>
                            <label className="text-sm text-[#BBB8B2] font-semibold">Email</label>
                            <input
                                type="email"
                                required
                                placeholder="youremail@gmail.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full mt-2 px-3 py-2 bg-[#1f1f27] text-[#BBB8B2] border border-[#444] rounded-lg outline-none focus:border-[#DE9151] transition duration-300"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="text-sm text-[#BBB8B2] font-semibold">Password</label>
                            <input
                                type="password"
                                required
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full mt-2 px-3 py-2 bg-[#1f1f27] text-[#BBB8B2] border border-[#444] rounded-lg outline-none focus:border-[#DE9151] transition duration-300"
                            />
                        </div>

                        {/* Error */}
                        {errorMessage && (
                            <span className="text-[#F34213] font-semibold">{errorMessage}</span>
                        )}

                        {/* Sign In Button */}
                        <button
                            type="submit"
                            disabled={isSigningIn}
                            className={`w-full px-4 py-2 rounded-lg font-semibold text-[#2E2E3A] transition duration-300
                                ${isSigningIn
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-[#DE9151] hover:bg-[#BC5D2E] hover:shadow-xl'
                                }`}
                        >
                            {isSigningIn ? 'Signing In...' : 'Sign In'}
                        </button>
                    </form>

                    {/* Register Link */}
                    <p className="text-center text-sm text-[#BBB8B2]">
                        Don't have an account?{' '}
                        <Link to="/register" className="font-bold text-[#DE9151] hover:underline">
                            Sign up
                        </Link>
                    </p>

                    {/* Divider */}
                    <div className="flex items-center gap-3">
                        <div className="flex-1 border-b border-[#555]" />
                        <span className="text-[#BBB8B2] text-sm font-semibold">OR</span>
                        <div className="flex-1 border-b border-[#555]" />
                    </div>

                    {/* Google Button */}
                    <button
                        disabled={isSigningIn}
                        onClick={onGoogleSignIn}
                        className={`w-full flex items-center justify-center gap-3 py-2.5 rounded-lg text-sm font-medium
                            bg-[#BBB8B2] text-[#2E2E3A] border border-[#999]
                            ${isSigningIn ? 'cursor-not-allowed' : 'hover:bg-white transition duration-300'}
                        `}
                    >
                        <svg className="w-5 h-5" viewBox="0 0 48 48" fill="none">
                            <g clipPath="url(#clip0)">
                                <path d="M47.532 24.5528C47.532 22.9214 47.3997 21.2811 47.1175 19.6761H24.48V28.9181H37.4434C36.9055 31.8988 35.177 34.5356 32.6461 36.2111V42.2078H40.3801C44.9217 38.0278 47.532 31.8547 47.532 24.5528Z" fill="#4285F4" />
                                <path d="M24.48 48.0016C30.9529 48.0016 36.4116 45.8764 40.3888 42.2078L32.6549 36.2111C30.5031 37.675 27.7252 38.5039 24.4888 38.5039C18.2275 38.5039 12.9187 34.2798 11.0139 28.6006H3.03296V34.7825C7.10718 42.8868 15.4056 48.0016 24.48 48.0016Z" fill="#34A853" />
                                <path d="M11.0051 28.6006C9.99973 25.6199 9.99973 22.3922 11.0051 19.4115V13.2296H3.03298C-0.371021 20.0112 -0.371021 28.0009 3.03298 34.7825L11.0051 28.6006Z" fill="#FBBC04" />
                                <path d="M24.48 9.49932C27.9016 9.44641 31.2086 10.7339 33.6866 13.0973L40.5387 6.24523C36.2 2.17101 30.4414 -0.068932 24.48 0.00161733C15.4055 0.00161733 7.10718 5.11644 3.03296 13.2296L11.005 19.4115C12.901 13.7235 18.2187 9.49932 24.48 9.49932Z" fill="#EA4335" />
                            </g>
                            <defs>
                                <clipPath id="clip0">
                                    <rect width="48" height="48" fill="white" />
                                </clipPath>
                            </defs>
                        </svg>
                        {isSigningIn ? 'Signing In...' : 'Continue with Google'}
                    </button>
                </div>
            </main>

            <ErrorModal isOpen={errorModal} errorMessage={errorMessage} onClose={handleCloseModal} />
        </div>
    )
}
