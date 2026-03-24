import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Mail, Lock, Loader2, Building2, User, 
  Smartphone, ShieldCheck, RefreshCcw, Eye, EyeOff, ArrowLeft, Key
} from 'lucide-react';
import { auth, db } from '../firebase'; 
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

const Auth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { requestLocation } = useAuth();
  
  // 1. CATCH ROLE WITH PERSISTENCE
  const role = location.state?.role || sessionStorage.getItem('temp_role') || 'user'; 
  const isBusiness = role === 'business';

  const [isLogin, setIsLogin] = useState(location.state?.initialMode !== 'signup');
  const [usePhone, setUsePhone] = useState(false);
  const [otpSent, setOtpSent] = useState(false); 
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(''); 
  
  const [captchaCode, setCaptchaCode] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');

  const generateCaptcha = () => {
    const code = Math.random().toString(36).substring(2, 7).toUpperCase();
    setCaptchaCode(code);
  };

  useEffect(() => {
    if (location.state?.role) {
      sessionStorage.setItem('temp_role', location.state.role);
    } else if (!sessionStorage.getItem('temp_role')) {
      navigate('/select-role');
    }
    generateCaptcha();
  }, [location.state, navigate]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const userRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(userRef);

      if (!docSnap.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          fullName: user.displayName,
          email: user.email,
          role: role,
          createdAt: new Date().toISOString()
        });
        isBusiness ? navigate('/business-setup') : navigate('/create-profile');
      } else {
        const data = docSnap.data();
        data.role === 'business' ? navigate('/business-dashboard') : navigate('/dashboard');
      }
      requestLocation();
    } catch (error) { 
      toast.error("Google sync failed"); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    
    // --- PHONE FLOW LOGIC (FIXED REDIRECT) ---
    if (usePhone) {
      if (!otpSent) {
        setLoading(true);
        setTimeout(() => {
          setOtpSent(true);
          setLoading(false);
          toast.success("OTP sent to " + phoneNumber);
        }, 1200);
        return;
      } else {
        setLoading(true);
        // MOCK VERIFICATION LOGIC
        // In real Firebase, you'd use confirmationResult.confirm(otp)
        setTimeout(async () => {
          try {
             // After "Verification", we MUST check Firestore for the role
             // For this mock, we are assuming the user already exists or we create them
             const mockUid = "phone_user_123"; 
             const userRef = doc(db, "users", mockUid);
             const docSnap = await getDoc(userRef);

             if (docSnap.exists()) {
                const userRole = docSnap.data().role;
                userRole === 'business' ? navigate('/business-dashboard') : navigate('/dashboard');
             } else {
                // If new phone user, save the role they selected on the previous screen
                await setDoc(userRef, { uid: mockUid, phoneNumber, role: role });
                isBusiness ? navigate('/business-setup') : navigate('/create-profile');
             }
             toast.success("Mobile Verified!");
          } catch (err) {
             toast.error("Role detection failed");
          } finally {
             setLoading(false);
          }
        }, 1500);
        return;
      }
    }

    // --- EMAIL FLOW LOGIC ---
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      toast.error("Invalid Captcha Code");
      setCaptchaInput('');
      return generateCaptcha();
    }

    if (!isLogin && password !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    setLoading(true);
    try {
      if (isLogin) {
        const res = await signInWithEmailAndPassword(auth, email, password);
        const docSnap = await getDoc(doc(db, "users", res.user.uid));
        const userRole = docSnap.data()?.role;
        userRole === 'business' ? navigate('/business-dashboard') : navigate('/dashboard');
      } else {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, "users", res.user.uid), {
          uid: res.user.uid,
          fullName: displayName,
          email,
          role: role,
          createdAt: new Date().toISOString()
        });
        isBusiness ? navigate('/business-setup') : navigate('/create-profile');
      }
      requestLocation();
    } catch (error) {
      toast.error(error.message.replace("Firebase: ", "").replace(/\(auth.*\)\.?/, ""));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-[calc(100vh-80px)] w-full flex items-center justify-center p-6 py-12 relative overflow-y-auto transition-colors duration-1000 ${isBusiness ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <div className="fixed inset-0 z-0 bg-cover bg-center opacity-20 grayscale pointer-events-none" style={{ backgroundImage: "url('/que.jpg')" }} />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[460px] bg-white p-8 md:p-12 rounded-[3.5rem] shadow-2xl relative z-10 border border-slate-100 my-auto"
      >
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-6 py-2 rounded-full shadow-md border border-slate-50">
          <span className={`text-[10px] font-black uppercase tracking-widest ${isBusiness ? 'text-emerald-600' : 'text-blue-600'}`}>
            {role} Access Active
          </span>
        </div>

        <button onClick={() => navigate('/select-role')} className="absolute left-8 top-10 p-2 text-slate-300 hover:text-slate-800 transition-colors">
          <ArrowLeft size={20} />
        </button>

        <div className="text-center mb-10">
          <div className={`w-16 h-16 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl ${isBusiness ? 'bg-emerald-600 shadow-emerald-200' : 'bg-blue-600 shadow-blue-200'}`}>
            {isBusiness ? <Building2 className="text-white" size={32} /> : <User className="text-white" size={32} />}
          </div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">
            {isLogin ? 'Welcome Back' : isBusiness ? 'Partner Sign Up' : 'Join QuickQ'}
          </h2>
        </div>

        <div className="flex bg-slate-50 p-1.5 rounded-2xl mb-8 border border-slate-100">
          <button onClick={() => {setUsePhone(false); setOtpSent(false);}} className={`flex-1 py-3 rounded-xl text-[10px] font-black transition-all ${!usePhone ? 'bg-white shadow-sm text-slate-900 border border-slate-100' : 'text-slate-400'}`}>EMAIL ID</button>
          <button onClick={() => setUsePhone(true)} className={`flex-1 py-3 rounded-xl text-[10px] font-black transition-all ${usePhone ? 'bg-white shadow-sm text-slate-900 border border-slate-100' : 'text-slate-400'}`}>MOBILE OTP</button>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <AnimatePresence mode="wait">
            {!usePhone ? (
              <motion.div key="email-fields" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <motion.button 
                  type="button"
                  onClick={handleGoogleLogin}
                  className="w-full flex items-center justify-center gap-4 bg-white border border-slate-200 py-4 rounded-2xl font-bold text-slate-700 hover:bg-slate-50 transition-all mb-4 shadow-sm text-sm active:scale-95"
                >
                  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Google_%22G%22_logo.svg/3840px-Google_%22G%22_logo.svg.png" className="w-5 h-5" alt="G" />
                  Continue with Google
                </motion.button>

                {!isLogin && (
                  <Input icon={User} placeholder={isBusiness ? "Business/Org Name" : "Your Full Name"} value={displayName} onChange={setDisplayName} />
                )}
                <Input icon={Mail} type="email" placeholder="Email Address" value={email} onChange={setEmail} />
                
                <div className="relative">
                  <Input icon={Lock} type={showPass ? "text" : "password"} placeholder="Password" value={password} onChange={setPassword} />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300">
                    {showPass ? <EyeOff size={18}/> : <Eye size={18}/>}
                  </button>
                </div>

                {!isLogin && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}>
                    <Input icon={ShieldCheck} type="password" placeholder="Confirm Password" value={confirmPassword} onChange={setConfirmPassword} />
                  </motion.div>
                )}

                <div className="flex gap-3 pt-2">
                  <div className="relative flex-1 h-[64px] bg-slate-900 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-slate-800 shadow-inner group">
                    <span className="relative z-10 text-2xl font-mono font-black tracking-[0.5em] text-blue-400 select-none">{captchaCode}</span>
                    <motion.div animate={{ x: [-200, 200] }} transition={{ repeat: Infinity, duration: 3, ease: "linear" }} className="absolute inset-0 w-20 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12" />
                  </div>
                  <button type="button" onClick={generateCaptcha} className="h-[64px] w-[64px] flex items-center justify-center bg-blue-50 text-blue-600 rounded-2xl active:scale-90 transition-all"><RefreshCcw size={22} /></button>
                  <input type="text" placeholder="Code" required maxLength={5} className="w-24 h-[64px] bg-white rounded-2xl text-center font-black border-2 border-slate-100 focus:border-blue-500 outline-none uppercase" value={captchaInput} onChange={(e) => setCaptchaInput(e.target.value)} />
                </div>
              </motion.div>
            ) : (
              <motion.div key="phone-fields" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                {!otpSent ? (
                  <Input icon={Smartphone} type="tel" placeholder="+91 00000 00000" value={phoneNumber} onChange={setPhoneNumber} />
                ) : (
                  <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                    <Input icon={Key} type="text" placeholder="Enter 6-digit OTP" maxLength={6} value={otp} onChange={setOtp} />
                    <button type="button" onClick={() => setOtpSent(false)} className="text-[10px] font-black text-blue-600 mt-2 ml-2 uppercase tracking-widest">Change Number</button>
                  </motion.div>
                )}
                <p className="text-[10px] text-center text-slate-400 font-bold px-4 leading-relaxed italic">
                  {otpSent ? "Verification code has been sent." : "Verification code will be sent shortly."}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full text-white py-5 rounded-[2rem] font-black text-sm flex items-center justify-center gap-2 active:scale-95 transition-all shadow-xl mt-6 ${isBusiness ? 'bg-slate-900 shadow-slate-200' : 'bg-blue-600 shadow-blue-100'}`}
          >
            {loading ? <Loader2 className="animate-spin" /> : (usePhone ? (otpSent ? 'VERIFY OTP' : 'SEND OTP') : (isLogin ? 'LOG IN' : 'CREATE ACCOUNT'))}
          </button>
        </form>

        <div className="mt-10 text-center">
          <button onClick={() => setIsLogin(!isLogin)} className="text-[11px] font-black text-slate-300 hover:text-slate-800 transition-colors uppercase tracking-[0.2em]">
            {isLogin ? "No account? Register" : "Have account? Login"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const Input = ({ icon: Icon, value, onChange, ...props }) => (
  <div className="relative group">
    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors"><Icon size={18} /></div>
    <input {...props} value={value} onChange={(e) => onChange(e.target.value)} className="w-full pl-14 pr-6 py-4 bg-slate-50 rounded-[1.5rem] outline-none font-bold text-slate-700 border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all shadow-sm" />
  </div>
);

export default Auth;