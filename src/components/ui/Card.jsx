import React from 'react';

const Card = ({ 
  children,
  title,
  subtitle,
  headerAction,
  footer,
  variant = 'default',
  padding = 'normal',
  hoverable = false,
  clickable = false,
  onClick,
  className = '',
  headerClassName = '',
  bodyClassName = '',
  footerClassName = '',
  ...props 
}) => {
  // Variant styles
  const variants = {
    default: 'bg-white border border-gray-200',
    elevated: 'bg-white shadow-md',
    outlined: 'bg-white border-2 border-gray-300',
    ghost: 'bg-transparent',
  };

  // Padding styles
  const paddings = {
    none: '',
    small: 'p-3',
    normal: 'p-6',
    large: 'p-8',
  };

  // Hover effect
  const hoverEffect = hoverable || clickable 
    ? 'hover:shadow-lg transition-shadow duration-200' 
    : '';

  // Clickable cursor
  const cursorStyle = clickable || onClick ? 'cursor-pointer' : '';

  // Base classes
  const baseClasses = 'rounded-lg transition-all duration-200';

  // Combine card classes
  const combinedClasses = `
    ${baseClasses}
    ${variants[variant]}
    ${paddings[padding]}
    ${hoverEffect}
    ${cursorStyle}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  return (
    <div 
      className={combinedClasses}
      onClick={onClick}
      {...props}
    >
      {/* Header */}
      {(title || subtitle || headerAction) && (
        <div className={`flex justify-between items-start mb-4 ${padding === 'none' ? 'p-6 pb-0' : ''} ${headerClassName}`}>
          <div className="flex-1">
            {title && (
              <h3 className="text-lg font-semibold text-gray-900">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-sm text-gray-500 mt-1">
                {subtitle}
              </p>
            )}
          </div>
          {headerAction && (
            <div className="ml-4">
              {headerAction}
            </div>
          )}
        </div>
      )}

      {/* Body */}
      <div className={bodyClassName}>
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <div className={`mt-4 pt-4 border-t border-gray-200 ${padding === 'none' ? 'px-6 pb-6' : ''} ${footerClassName}`}>
          {footer}
        </div>
      )}
    </div>
  );
};

// Card Header Component (opsional, untuk custom header)
export const CardHeader = ({ children, className = '' }) => {
  return (
    <div className={`mb-4 ${className}`}>
      {children}
    </div>
  );
};

// Card Body Component (opsional, untuk custom body)
export const CardBody = ({ children, className = '' }) => {
  return (
    <div className={className}>
      {children}
    </div>
  );
};

// Card Footer Component (opsional, untuk custom footer)
export const CardFooter = ({ children, className = '' }) => {
  return (
    <div className={`mt-4 pt-4 border-t border-gray-200 ${className}`}>
      {children}
    </div>
  );
};

export default Card;