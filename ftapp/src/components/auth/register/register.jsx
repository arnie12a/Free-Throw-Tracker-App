import React, { useState } from 'react'
import { Navigate, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/authContext'
import { doCreateUserWithEmailAndPassword } from '../../firebase/auth'
import { doc, setDoc } from "firebase/firestore"
import { db } from '../../firebase/firebase'
import ErrorModal from '../../ErrorModal'

export default function Register() {

    const navigate = useNavigate()

    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [isRegistering, setIsRegistering] = useState(false)
    const [errorModal, setErrorModal] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    const { userLoggedIn } = useAuth()

    const handleCloseModal = () => {
        setErrorModal(false)
        navigate('/')
    }

    const onSubmit = async (e) => {
        e.preventDefault()

        try {
            if (!isRegistering) {
                setIsRegistering(true)

                if (password !== confirmPassword) {
                    setErrorMessage('Passwords do not match')
                    setErrorModal(true)
                    setIsRegistering(false)
                    return
                }

                const userCredential = await doCreateUserWithEmailAndPassword(email, password)
                const user = userCredential.user

                await setDoc(doc(db, 'users', user.uid), {
                    firstName,
                    lastName,
                    email,
                    uid: user.uid,
                    ftGoalPercentage: 0,
                    position: 'None',
                    ftPercentage: 0
                })

                navigate('/home')
            }
        } catch {
            setErrorMessage('Error when trying to register your account. Try again')
            setErrorModal(true)
            setIsRegistering(false)
        }
    }

    return (
        <>
            {userLoggedIn && <Navigate to="/home" replace />}

            <main className="w-full h-screen flex justify-center items-center bg-[#2E2E3A]">
                <div className="w-96 p-6 rounded-2xl shadow-2xl border border-[#3d3d4a] bg-[#2E2E3A]/90 backdrop-blur-md space-y-6">

                    {/* Title */}
                    <div className="text-center mb-4">
                        <h3 className="text-[#BBB8B2] text-2xl font-bold tracking-wide">
                            Create a New Account
                        </h3>
                    </div>

                    {/* Form */}
                    <form onSubmit={onSubmit} className="space-y-4">

                        {/* First + Last Name */}
                        <div className="flex space-x-4">
                            <div className="w-1/2">
                                <label className="text-sm text-[#BBB8B2] font-semibold">First Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Lebron"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    className="w-full mt-2 px-3 py-2 bg-[#1f1f27] text-[#BBB8B2] border border-[#444] rounded-lg outline-none focus:border-[#DE9151] transition duration-300"
                                />
                            </div>

                            <div className="w-1/2">
                                <label className="text-sm text-[#BBB8B2] font-semibold">Last Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="James"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    className="w-full mt-2 px-3 py-2 bg-[#1f1f27] text-[#BBB8B2] border border-[#444] rounded-lg outline-none focus:border-[#DE9151] transition duration-300"
                                />
                            </div>
                        </div>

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
                                placeholder="************"
                                disabled={isRegistering}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full mt-2 px-3 py-2 bg-[#1f1f27] text-[#BBB8B2] border border-[#444] rounded-lg outline-none focus:border-[#DE9151] transition duration-300"
                            />
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="text-sm text-[#BBB8B2] font-semibold">Confirm Password</label>
                            <input
                                type="password"
                                required
                                placeholder="************"
                                disabled={isRegistering}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full mt-2 px-3 py-2 bg-[#1f1f27] text-[#BBB8B2] border border-[#444] rounded-lg outline-none focus:border-[#DE9151] transition duration-300"
                            />
                        </div>

                        {/* Error */}
                        {errorMessage && (
                            <span className="text-[#F34213] font-semibold">{errorMessage}</span>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isRegistering}
                            className={`w-full px-4 py-2 rounded-lg font-semibold text-[#2E2E3A] transition duration-300
                                ${isRegistering
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-[#DE9151] hover:bg-[#BC5D2E] hover:shadow-xl'
                                }`}
                        >
                            {isRegistering ? 'Signing Up...' : 'Sign Up'}
                        </button>

                        {/* Login Link */}
                        <div className="text-sm text-center text-[#BBB8B2]">
                            Already have an account?{' '}
                            <Link to="/login" className="font-bold text-[#DE9151] hover:underline">
                                Continue
                            </Link>
                        </div>
                    </form>
                </div>
            </main>

            <ErrorModal isOpen={errorModal} errorMessage={errorMessage} onClose={handleCloseModal} />
        </>
    )
}
