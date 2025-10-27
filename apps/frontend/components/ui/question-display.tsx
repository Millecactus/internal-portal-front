"use client";

import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { markdown } from '@codemirror/lang-markdown';
import { php } from '@codemirror/lang-php';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import { csharp } from '@replit/codemirror-lang-csharp';
import CodeMirror from '@uiw/react-codemirror';
import katex from "katex";
import "katex/dist/katex.min.css";
import React, { useEffect, useState } from 'react';

interface QuestionDisplayProps {
    content: string;
    className?: string;
}

interface ContentPart {
    type: 'text' | 'latex' | 'code';
    content: string;
    language?: string;
}

// Fonction pour détecter le langage de programmation dans le code
const detectLanguage = (code: string): string => {
    const trimmedCode = code.trim();

    if (trimmedCode.includes('<?php') || trimmedCode.includes('<?=')) return 'php';
    if (trimmedCode.includes('function') && trimmedCode.includes('=>')) return 'javascript';
    if (trimmedCode.includes('def ') || trimmedCode.includes('import ')) return 'python';
    if (trimmedCode.includes('public class') || trimmedCode.includes('System.out.println')) return 'java';
    if (trimmedCode.includes('#include') || trimmedCode.includes('std::')) return 'cpp';
    if (trimmedCode.includes('SELECT') || trimmedCode.includes('FROM') || trimmedCode.includes('WHERE')) return 'sql';
    if (trimmedCode.includes('using ') || trimmedCode.includes('namespace ') || trimmedCode.includes('public class')) return 'csharp';

    return 'text';
};

// Fonction pour obtenir l'extension de langage CodeMirror
const getLanguageExtension = (language: string) => {
    switch (language) {
        case 'php': return php();
        case 'javascript': return javascript();
        case 'python': return python();
        case 'java': return java();
        case 'cpp': return cpp();
        case 'sql': return sql();
        case 'csharp': return csharp();
        case 'markdown': return markdown();
        default: return null;
    }
};

// Fonction pour nettoyer le contenu des balises indésirables
const cleanContent = (content: string): string => {
    return content
        // Nettoyer les balises MathJax malformées
        .replace(/<MathJax\\[^>]*>/g, '')
        .replace(/<MathJax[^>]*>/g, '')
        // Nettoyer d'autres balises HTML indésirables
        .replace(/<[^>]*>/g, '')
        // Nettoyer les caractères d'échappement
        .replace(/\\/g, '')
        .trim();
};

// Fonction pour parser le contenu et identifier les blocs LaTeX et code
const parseContent = (content: string): ContentPart[] => {
    // Nettoyer le contenu d'abord
    const cleanedContent = cleanContent(content);
    const parts: ContentPart[] = [];
    let currentIndex = 0;

    // Regex pour détecter les blocs LaTeX ($$...$$ ou $...$)
    const latexRegex = /\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g;
    // Regex pour détecter les blocs de code (```langage...``` ou ```...```)
    const codeRegex = /```(\w+)?\n?([\s\S]*?)```/g;

    const matches: Array<{ type: 'latex' | 'code', start: number, end: number, content: string, language?: string }> = [];

    // Trouver tous les blocs LaTeX
    let match;
    while ((match = latexRegex.exec(cleanedContent)) !== null) {
        matches.push({
            type: 'latex',
            start: match.index,
            end: match.index + match[0].length,
            content: match[1] || match[2] // $$...$$ ou $...$
        });
    }

    // Trouver tous les blocs de code
    while ((match = codeRegex.exec(cleanedContent)) !== null) {
        matches.push({
            type: 'code',
            start: match.index,
            end: match.index + match[0].length,
            content: match[2],
            language: match[1] || detectLanguage(match[2])
        });
    }

    // Trier les matches par position
    matches.sort((a, b) => a.start - b.start);

    // Construire les parties
    matches.forEach((match) => {
        // Ajouter le texte avant le match
        if (currentIndex < match.start) {
            const textContent = cleanedContent.slice(currentIndex, match.start);
            if (textContent.trim()) {
                parts.push({ type: 'text', content: textContent });
            }
        }

        // Ajouter le match
        parts.push({
            type: match.type,
            content: match.content,
            language: match.language
        });

        currentIndex = match.end;
    });

    // Ajouter le texte restant
    if (currentIndex < cleanedContent.length) {
        const textContent = cleanedContent.slice(currentIndex);
        if (textContent.trim()) {
            parts.push({ type: 'text', content: textContent });
        }
    }

    return parts;
};

// Composant pour afficher une formule LaTeX
const LatexDisplay: React.FC<{ content: string }> = ({ content }) => {
    const [html, setHtml] = useState<string>('');

    useEffect(() => {
        try {
            const tempDiv = document.createElement('div');
            katex.render(content, tempDiv, {
                throwOnError: false,
                displayMode: content.includes('\n') || content.includes('\\[') || content.includes('\\(')
            });
            setHtml(tempDiv.innerHTML);
        } catch (error) {
            setHtml(`<span class="text-red-500 italic">$${content}$</span>`);
        }
    }, [content]);

    return <span dangerouslySetInnerHTML={{ __html: html }} />;
};

// Composant pour afficher du code avec coloration syntaxique
const CodeDisplay: React.FC<{ content: string; language?: string }> = ({ content, language = 'text' }) => {
    const languageExtension = getLanguageExtension(language);

    return (
        <div className="my-2 border rounded-md overflow-hidden">
            <CodeMirror
                value={content}
                extensions={languageExtension ? [languageExtension] : []}
                editable={false}
                basicSetup={{
                    lineNumbers: false,
                    foldGutter: false,
                    dropCursor: false,
                    allowMultipleSelections: false,
                    indentOnInput: false,
                    bracketMatching: false,
                    closeBrackets: false,
                    autocompletion: false,
                    highlightSelectionMatches: false,
                    searchKeymap: false,
                }}
                theme="dark"
                className="text-sm"
            />
        </div>
    );
};

export const QuestionDisplay: React.FC<QuestionDisplayProps> = ({ content, className = "" }) => {
    const [parts, setParts] = useState<ContentPart[]>([]);

    useEffect(() => {
        setParts(parseContent(content));
    }, [content]);

    return (
        <div className={`question-display ${className}`}>
            {parts.map((part, index) => {
                switch (part.type) {
                    case 'latex':
                        return <LatexDisplay key={index} content={part.content} />;
                    case 'code':
                        return <CodeDisplay key={index} content={part.content} language={part.language} />;
                    default:
                        return (
                            <span key={index} className="whitespace-pre-wrap">
                                {part.content}
                            </span>
                        );
                }
            })}
        </div>
    );
};

export default QuestionDisplay;
