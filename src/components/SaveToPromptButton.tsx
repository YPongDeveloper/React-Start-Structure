import React, { ReactNode } from "react";

interface ActionButtonProps {
    icon: ReactNode;
    onClick: () => void;
    className?: string;
    ariaLabel?: string;
}

const SaveToPromptButton: React.FC<ActionButtonProps> = ({
                                                             icon,
                                                             onClick,
                                                             className = "",
                                                             ariaLabel = "",
                                                         }) => {
    return (
        <button
            onClick={onClick}
            className={`p-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center justify-center gap-2 ${className}`}
            aria-label={ariaLabel}
            title={ariaLabel}
        >
            {icon}
            {ariaLabel && <span className="text-sm">{ariaLabel}</span>}
        </button>
    );
};

export default SaveToPromptButton;

