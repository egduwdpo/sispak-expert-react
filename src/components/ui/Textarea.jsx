import React, { forwardRef } from 'react';

const Textarea = forwardRef(({ 
  label,
  error,
  helperText,
  placeholder = '',
  disabled = false,
  required = false,
  rows = 4,
  fullWidth = true,
  showCharCount = false,
  maxLength,
  className = '',
  labelClassName = '',
  textareaClassName = '',
  value = '',
  ...props 
}, ref) => {
  // Base textarea classes
  const baseTextareaClasses = 'block w-full rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 resize-y';
  
  // State-based classes
  const stateClasses = error
    ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
    : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500';
  
  // Size classes
  const sizeClasses = 'px-4 py-2.5';
  
  // Disabled classes
  const disabledClasses = disabled ? 'bg-gray-100 cursor-not-allowed opacity-60' : 'bg-white';
  
  // Combine textarea classes
  const combinedTextareaClasses = `
    ${baseTextareaClasses}
    ${stateClasses}
    ${sizeClasses}
    ${disabledClasses}
    ${textareaClassName}
  `.trim().replace(/\s+/g, ' ');

  // Character count
  const currentLength = value?.length || 0;
  const showCount = showCharCount || maxLength;

  return (
    <div className={`${fullWidth ? 'w-full' : ''} ${className}`}>
      {/* Label */}
      {label && (
        <label className={`block text-sm font-medium text-gray-700 mb-2 ${labelClassName}`}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Textarea */}
      <textarea
        ref={ref}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        rows={rows}
        maxLength={maxLength}
        value={value}
        className={combinedTextareaClasses}
        {...props}
      />

      {/* Helper text, error, or character count */}
      <div className="flex justify-between items-start mt-2">
        <div className="flex-1">
          {(helperText || error) && (
            <p className={`text-sm ${error ? 'text-red-600' : 'text-gray-500'}`}>
              {error || helperText}
            </p>
          )}
        </div>
        
        {showCount && (
          <p className={`text-sm ml-2 ${
            maxLength && currentLength > maxLength * 0.9 
              ? 'text-yellow-600 font-medium' 
              : 'text-gray-500'
          }`}>
            {currentLength}
            {maxLength && ` / ${maxLength}`}
          </p>
        )}
      </div>
    </div>
  );
});

Textarea.displayName = 'Textarea';

export default Textarea;