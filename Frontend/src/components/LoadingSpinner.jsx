import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ text = 'Loading...' }) => {
  return (
    <div className="spinner-wrap">
      <Loader2 size={22} className="spin-icon" />
      <span>{text}</span>
    </div>
  );
};

export default LoadingSpinner;
