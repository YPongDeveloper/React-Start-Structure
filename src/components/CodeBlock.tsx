import React, {useEffect, useState} from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { dracula,twilight } from "react-syntax-highlighter/dist/esm/styles/prism";
import { FaClipboard,FaCheck  } from "react-icons/fa";

interface CodeBlockProps {
    code: string;
    language: string|undefined;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ code, language }) => {
    const dark = localStorage.getItem("theme");
    const [copied, setCopied] = useState(false);
    const handleCopyClick = () => {
        navigator.clipboard.writeText(code)
            .then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            })
            .catch((err) => {
                console.error("Error copying text: ", err);
            });
    };
    useEffect(() => {
        if(language=="c++"){
            language="cpp";
        }
    }, []);
    return (
        <div className="rounded-md shadow-lg overflow-hidden bg-gray-900 dark:bg-dark-prior p-4">
            <div className="flex items-center justify-between">
                <strong className="text-white dark:text-dark-background ">{language}</strong>
                <button
                    onClick={handleCopyClick}
                    className="text-white bg-gray-600 px-2 py-1 rounded-md hover:bg-gray-500 transition flex items-center gap-2"
                >
                    {copied ? <FaCheck/> : <FaClipboard/>}
                    {copied ? "Copied" : "Copy"}
                </button>
            </div>

            <SyntaxHighlighter
                language={language === "c++" ? "cpp" : language}
                style={dark == "dark" ? twilight : dracula}>
                {code}
            </SyntaxHighlighter>

        </div>
    );
};

export default CodeBlock;
