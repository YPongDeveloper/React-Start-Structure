import React, { ReactNode } from "react";

interface ActionButtonProps {
    icon: ReactNode;
    onClick: () => void;
    className?: string;
    ariaLabel?: string;
}

const ActionSettingButton: React.FC<ActionButtonProps> = ({
                                                             icon,
                                                             onClick,
                                                             className,
                                                             ariaLabel,
                                                         }) => {
    return (
        <button
            onClick={onClick}
            className={`p-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center justify-center ${className}`}
            aria-label={ariaLabel}
        >
            {icon}
        </button>
    );
};

export default ActionSettingButton;
