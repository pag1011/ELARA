import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// Reusable password input with a show/hide toggle.
export default function PasswordInput(props) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={show ? 'text' : 'password'}
        className="input"
        style={{ paddingRight: '3rem' }}
      />

      {/* Toggle password visibility when the eye button is clicked. */}
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}
