import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { Logo } from './Logo';

interface OTPVerificationProps {
  email: string;
  onVerified: (token: string, userId: string) => void;
  onBackToSignup: () => void;
}

export const OTPVerification: React.FC<OTPVerificationProps> = ({ email, onVerified, onBackToSignup }) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [canResend, setCanResend] = useState(false);

  // Timer for OTP expiry
  useEffect(() => {
    if (timeLeft <= 0) {
      setCanResend(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleOTPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(value);
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:5001/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Email verified successfully! Redirecting...');
        localStorage.setItem('medsage_token', data.token);
        localStorage.setItem('medsage_user_id', data.user_id);

        setTimeout(() => {
          onVerified(data.token, data.user_id);
        }, 1500);
      } else {
        setError(data.message || 'Failed to verify OTP');
      }
    } catch (err: any) {
      setError('Error verifying OTP. Please try again.');
      console.error('OTP verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5001/api/auth/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('OTP resent to your email');
        setTimeLeft(600);
        setCanResend(false);
        setOtp('');
      } else {
        setError(data.message || 'Failed to resend OTP');
      }
    } catch (err: any) {
      setError('Error resending OTP. Please try again.');
      console.error('Resend OTP error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col justify-center items-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none -z-10 opacity-20 bg-emerald-50"></div>

      <div className="max-w-md w-full vibe-card p-12 border-emerald-500/10 stagger-in relative z-10 bg-white/80 backdrop-blur-3xl shadow-2xl rounded-[48px]">
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full scale-150 animate-pulse"></div>
            <Logo size={60} className="relative z-10 animate-float" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 text-center">Verify Email</h2>
          <p className="text-gray-600 text-center text-sm mt-2">
            We've sent a verification code to <br />
            <span className="font-semibold text-emerald-600">{email}</span>
          </p>
        </div>

        <form onSubmit={handleVerifyOTP} className="space-y-6">
          {/* OTP Input */}
          <div>
            <label htmlFor="otp" className="block text-sm font-semibold text-gray-800 mb-3">
              Enter Verification Code
            </label>
            <input
              id="otp"
              type="text"
              value={otp}
              onChange={handleOTPChange}
              placeholder="000000"
              maxLength={6}
              className="w-full px-4 py-3 text-center text-2xl font-bold letter-spacing tracking-widest border-2 border-emerald-300 rounded-xl focus:outline-none focus:border-emerald-500 transition-colors duration-200 placeholder-gray-300"
            />
            <p className="text-xs text-gray-500 mt-2 text-center">
              {timeLeft > 0 ? (
                <>
                  Code expires in <span className="font-semibold">{formatTime(timeLeft)}</span>
                </>
              ) : (
                <span className="text-red-500 font-semibold">Code has expired</span>
              )}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm animate-shake">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-sm animate-fade-in">
              {success}
            </div>
          )}

          {/* Verify Button */}
          <Button
            type="submit"
            disabled={loading || otp.length !== 6 || timeLeft <= 0}
            className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-semibold py-3 rounded-xl transition-all duration-200 transform hover:scale-105 disabled:scale-100"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Verifying...
              </span>
            ) : (
              'Verify Email'
            )}
          </Button>

          {/* Resend OTP */}
          <div className="text-center">
            {canResend || timeLeft <= 30 ? (
              <p className="text-sm text-gray-700">
                Didn't receive code?{' '}
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={loading}
                  className="text-emerald-600 font-semibold hover:text-emerald-700 underline disabled:opacity-50"
                >
                  Resend OTP
                </button>
              </p>
            ) : (
              <p className="text-xs text-gray-500">
                Resend code in <span className="font-semibold">{formatTime(timeLeft)}</span>
              </p>
            )}
          </div>

          {/* Back to Signup */}
          <button
            type="button"
            onClick={onBackToSignup}
            className="w-full text-center text-sm text-gray-600 hover:text-gray-900 font-semibold py-2 transition-colors duration-200"
          >
            ← Back to Signup
          </button>
        </form>

        {/* Info */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-xs text-center text-gray-500">
            Please check your spam/junk folder if you don't see the email in a few seconds.
          </p>
        </div>
      </div>
    </div>
  );
};
