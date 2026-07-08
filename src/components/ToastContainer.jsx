import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { RiCheckboxCircleLine, RiErrorWarningLine, RiInformationLine } from 'react-icons/ri';

const icons = {
  success: <RiCheckboxCircleLine className="text-green-400 text-xl flex-shrink-0" />,
  error: <RiErrorWarningLine className="text-red-400 text-xl flex-shrink-0" />,
  info: <RiInformationLine className="text-blue-400 text-xl flex-shrink-0" />,
  warning: <RiErrorWarningLine className="text-yellow-400 text-xl flex-shrink-0" />,
};

const colors = {
  success: 'border-green-500/40 bg-green-500/10',
  error: 'border-red-500/40 bg-red-500/10',
  info: 'border-blue-500/40 bg-blue-500/10',
  warning: 'border-yellow-500/40 bg-yellow-500/10',
};

export default function ToastContainer() {
  const { notifications } = useApp();
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {notifications.map(n => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 100, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.8 }}
            className={`glass pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border max-w-xs ${colors[n.type] || colors.info} shadow-2xl`}
          >
            {icons[n.type] || icons.info}
            <p className="text-sm text-white font-medium">{n.msg}</p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
