"use client";
import { useState, useRef } from "react";

export default function PasteImageTextarea() {
    const [images, setImages] = useState([]);
    const fileCounter = useRef(0);

    const handlePaste = (e) => {
        const items = e.clipboardData.items;

        for (const item of items) {
            if (item.type.indexOf("image") !== -1) {
                const file = item.getAsFile();

                if (file) {
                    const url = URL.createObjectURL(file);

                    setImages((prev) => [
                        ...prev,
                        { id: fileCounter.current++, file, url }
                    ]);
                }
            }
        }
    };

    return (
        <div className="flex flex-col gap-4 p-4 max-w-xl">
            <textarea
                className="border p-3 rounded"
                rows={5}
                placeholder="Paste screenshot here (Ctrl+V / ⌘+V)"
                onPaste={handlePaste}
            />

            {/* Preview uploaded/pasted images */}
            <div className="w-full">
                {images.map((img) => (
                    <span key={img.id} className="flex border rounded p-2" style={{ width: '200px', margin: '10px', background: 'green' }}>
                        <img
                            src={img.url}
                            alt="Screenshot"
                            className="w-48 h-auto rounded shadow"
                        />
                    </span>
                ))}
            </div>
        </div>
    );
}
