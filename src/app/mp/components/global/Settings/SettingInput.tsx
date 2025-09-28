import React, { ChangeEvent } from 'react'

interface SettingInputProps {
  label: string;
  description?: string;
  type: "text" | "email" | "password" | "number" | "textarea";
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

const SettingInput = ({ label, description, type, value, onChange }: SettingInputProps) => {
  return (
    <div className='flex flex-col gap-2 w-full'>
      <div className='flex flex-col'>
        <p className='text-md text-amber-700 font-medium'>{label}</p>
        {description && <p className='text-sm text-amber-900/60'>{description}</p>}
      </div>
      {type === "textarea" ? (
        <textarea
          value={value}
          rows={4}
          onChange={onChange}
          className='resize-none rounded-xl border border-amber-200 bg-amber-50 w-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors duration-150' />
      ) : (
        <input
          type={type}
          value={value}
          onChange={onChange}
          className='rounded-xl border border-amber-200 bg-amber-50 w-full h-12 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors duration-150' />
      )}

    </div>
  )
}

export default SettingInput
