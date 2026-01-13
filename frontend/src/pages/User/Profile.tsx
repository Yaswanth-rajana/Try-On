import React, { useState, useEffect } from 'react';
import { AuthService } from '../../services/auth';
import { useAuth } from '../../contexts/AuthContext';
import { User, Shield, Camera, Check, X, Smartphone } from 'lucide-react';
import { motion } from 'framer-motion';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [is2FASettingUp, setIs2FASettingUp] = useState(false);
    const [qrCode, setQrCode] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);

    const start2FASetup = async () => {
        try {
            setLoading(true);
            const data = await AuthService.generate2FA();
            setQrCode(data.qrCode);
            setIs2FASettingUp(true);
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setLoading(false);
        }
    };

    const verify2FA = async () => {
        try {
            setLoading(true);
            await AuthService.verify2FA(verificationCode);
            setMessage({ type: 'success', text: '2FA Enabled Successfully' });
            setIs2FASettingUp(false);
            updateUser({ twoFactorEnabled: true });
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8"
            >
                <div className="flex items-center gap-6 mb-8">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-full bg-indigo-50 flex items-center justify-center overflow-hidden border-4 border-white shadow-md">
                            {user?.avatar ? (
                                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-10 h-10 text-indigo-300" />
                            )}
                        </div>
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
                        <p className="text-gray-500">{user?.email}</p>
                    </div>
                </div>

                <div className="border-t border-gray-100 pt-8">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Shield className="w-5 h-5 text-indigo-600" /> Security Settings
                    </h2>

                    <div className="bg-gray-50 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${user?.twoFactorEnabled ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-500'}`}>
                                    <Smartphone className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-medium text-gray-900">Two-Factor Authentication</h3>
                                    <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
                                </div>
                            </div>
                            <button
                                onClick={user?.twoFactorEnabled ? () => { } : start2FASetup}
                                disabled={!!user?.twoFactorEnabled}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                  ${user?.twoFactorEnabled
                                        ? 'bg-green-100 text-green-700 cursor-default'
                                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                    }`}
                            >
                                {user?.twoFactorEnabled ? 'Enabled' : 'Enable 2FA'}
                            </button>
                        </div>

                        {is2FASettingUp && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="mt-6 border-t border-gray-200 pt-6"
                            >
                                <div className="flex flex-col md:flex-row gap-8 items-center">
                                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                        <img src={qrCode} alt="2FA QR Code" className="w-48 h-48" />
                                    </div>
                                    <div className="flex-1 space-y-4">
                                        <h4 className="font-medium text-gray-900">Scan QR Code</h4>
                                        <p className="text-sm text-gray-500">
                                            Use an authenticator app (like Google Authenticator) to scan this QR code, then enter the 6-digit code below.
                                        </p>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={verificationCode}
                                                onChange={(e) => setVerificationCode(e.target.value)}
                                                placeholder="000 000"
                                                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-center tracking-widest"
                                            />
                                            <button
                                                onClick={verify2FA}
                                                disabled={loading || verificationCode.length < 6}
                                                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                                            >
                                                {loading ? 'Verifying...' : 'Verify'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {message.text && (
                            <div className={`mt-4 p-3 rounded-lg text-sm ${message.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                                {message.text}
                            </div>
                        )}
                    </div>
                </div>


                {/* Danger Zone */}
                <div className="border-t border-gray-100 pt-8 mt-8">
                    <h2 className="text-lg font-semibold mb-4 text-red-600 flex items-center gap-2">
                        <Shield className="w-5 h-5" /> Danger Zone
                    </h2>
                    <div className="bg-red-50 rounded-xl p-6 border border-red-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-medium text-red-900">Delete Account</h3>
                                <p className="text-sm text-red-700">Permanently remove your account and all data. This action cannot be undone.</p>
                            </div>
                            <button
                                onClick={async () => {
                                    if (window.confirm("Are you sure you want to permanently delete your account? This cannot be undone.")) {
                                        try {
                                            setLoading(true);
                                            await AuthService.deleteAccount();
                                            // Force logout/redirect
                                            window.location.href = '/login';
                                        } catch (e: any) {
                                            setMessage({ type: 'error', text: e.message || "Failed to delete account" });
                                        } finally {
                                            setLoading(false);
                                        }
                                    }
                                }}
                                disabled={loading}
                                className="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                            >
                                {loading ? 'Deleting...' : 'Delete Account'}
                            </button>
                        </div>
                    </div>
                </div>
            </motion.div >
        </div >
    );
};

export default Profile;
