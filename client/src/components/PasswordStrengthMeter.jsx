import React from "react";

const score = (password) => {
  let s = 0;
  if (!password) return 0;
  if (password.length >= 8) s++;
  if (password.length >= 12) s++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) s++;
  if (/[0-9]/.test(password)) s++;
  if (/[!@#$%^&*(),.?":{}|<>_\-+=[\]/\\;'`~]/.test(password)) s++;
  return Math.min(s, 4);
};

const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"];
const colors = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-blue-500", "bg-green-500"];

const PasswordStrengthMeter = ({ password }) => {
  const s = score(password);
  if (!password) return null;
  return (
    <div className="mt-1.5">
      <div className="flex gap-1 h-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`flex-1 rounded-full ${i < s ? colors[s] : "bg-slate-200 dark:bg-slate-700"}`} />
        ))}
      </div>
      <p className="text-xs mt-1 text-slate-500 dark:text-slate-400">{labels[s]}</p>
    </div>
  );
};

export default PasswordStrengthMeter;
