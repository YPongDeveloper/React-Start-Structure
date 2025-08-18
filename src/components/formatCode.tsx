import prettier from "prettier/standalone";
import parserBabel from "prettier/parser-babel";
import parserHtml from "prettier/parser-html";
import parserCss from "prettier/parser-postcss";
import parserJava from "prettier-plugin-java";

interface FormatCodeOptions {
    code: string;
    language: "javascript" | "typescript" | "html" | "java"|"css" ;
}

export const formatCode = async ({ code, language }: FormatCodeOptions): Promise<string> => {
    try {
        let parser;
        let prettierParser;

        switch (language) {
            case "html":
                parser = parserHtml;
                prettierParser = "html";
                break;
            case "css":
                parser = parserCss;
                prettierParser = "css";
                break;
            case "java":
                parser = parserJava;
                prettierParser = "java";
                break;

            case "typescript":
            case "javascript":
                parser = parserBabel;
                prettierParser = language;
                break;
            default:
                throw new Error("Language not supported by Prettier.");
        }

        console.log("Before formatting:", code);

        const formattedCode = prettier.format(code, {
            parser: prettierParser,
            plugins: [parser],
            semi: true,
            singleQuote: true,
        });

        console.log("After formatting:", formattedCode);

        return formattedCode;
    } catch (error) {
        console.error("Error formatting code:", error);
        return code;
    }
};
