import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Splash from './pages/Splash';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import SendMoney from './pages/SendMoney';
import OTPScreen from './pages/OTPScreen';
import ResultScreen from './pages/ResultScreen';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';

const pageVariants = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.25, ease: 'easeOut' } },
  exit: { opacity: 0, x: -24, transition: { duration: 0.15 } },
};

function Page({ children }) {
  return <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="w-full">{children}</motion.div>;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Page><Splash /></Page>} />
        <Route path="/login" element={<Page><Login /></Page>} />
        <Route path="/signup" element={<Page><Signup /></Page>} />
        <Route path="/home" element={<Page><Home /></Page>} />
        <Route path="/send" element={<Page><SendMoney /></Page>} />
        <Route path="/otp" element={<Page><OTPScreen /></Page>} />
        <Route path="/result" element={<Page><ResultScreen /></Page>} />
        <Route path="/profile" element={<Page><Profile /></Page>} />
        <Route path="/dashboard" element={<Page><Dashboard /></Page>} />
        <Route path="/history" element={<Page><Dashboard /></Page>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen font-inter max-w-[430px] mx-auto relative overflow-x-hidden shadow-2xl bg-dark-bg text-text-primary">
        <AnimatedRoutes />
      </div>
    </BrowserRouter>
  );
}
