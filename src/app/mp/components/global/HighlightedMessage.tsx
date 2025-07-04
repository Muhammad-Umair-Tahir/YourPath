"use client";

import { File as FileIcon } from "lucide-react";
import Image from "next/image";
import React from "react";

interface HighlightedMessageProps {
    content: string | undefined;
    className?: string;
    attachments?: Array<{ name: string, type: string, size: number, url: string }>;
}

const FLAGS = ["@quiz", "@visualize"];

const HighlightedMessage: React.FC<HighlightedMessageProps> = ({
    content = "",
    className = "",
    attachments = []
}) => {
    const getHighlightedText = () => {
        // If content is undefined or null, return empty array
        if (!content) {
            return [{
                text: "",
                isFlag: false
            }];
        }

        let text = content;
        let spans = [];
        let lastIndex = 0;

        // Find all flag occurrences
        FLAGS.forEach(flag => {
            const regex = new RegExp(`^${flag}\\b|\\s${flag}\\b`, "g");
            let match;

            while ((match = regex.exec(text)) !== null) {
                // Add non-flag text before this match
                if (match.index > lastIndex) {
                    spans.push({
                        text: text.slice(lastIndex, match.index),
                        isFlag: false
                    });
                }

                // Add the flag
                const flagStart = match.index + (match[0].startsWith(" ") ? 1 : 0);
                spans.push({
                    text: text.slice(flagStart, flagStart + flag.length),
                    isFlag: true
                });

                lastIndex = flagStart + flag.length;
            }
        });

        // Add remaining text after last flag
        if (lastIndex < text.length) {
            spans.push({
                text: text.slice(lastIndex),
                isFlag: false
            });
        }

        // If no spans were created (no matches found), return the entire text
        if (spans.length === 0) {
            return [{
                text: text,
                isFlag: false
            }];
        }

        return spans;
    };

    return (
        <div className={className}>
            {getHighlightedText().map((span, i) => (
                <div key={i}>
                    <span
                        key={i}
                        className={span.isFlag ? "text-blue-500 font-medium" : ""}
                    >
                        {span.text}
                    </span>
                    {
                        attachments && attachments.length > 0 && (
                            <div className="flex flex-row gap-2 mt-3">
                                {attachments.map((attachment, index) =>
                                 attachment.type.startsWith("image/") ? (
                                    <div key={index} className="w-full h-full w-full max-h-56">
                                        <Image
                                            key={index}
                                            src={attachment.url}
                                            alt={attachment.name}
                                            width={1000}
                                            height={1000}
                                            className="w-full h-full max-h-56 object-cover rounded-lg"
                                        />
                                    </div>
                                ) : (
                                    <div key={index}>
                                        <div className="w-20 h-20 rounded-lg bg-gray-200">
                                            <FileIcon className="w-8 h-8" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    }
                </div>
            ))}
        </div>
    );
};

export default HighlightedMessage; 