import React, { useRef, useState } from 'react';
import './popup.scss';

export const Popup = () => {
	const [images, setImages] = useState<string[]>([]);
	const [darkMode, setDarkMode] = useState(false);
	const editorRef = useRef<HTMLDivElement>(null);
	const faker = 'Notes are saved in cloud';
	let answer = 'Temporary text';

	const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
		const clipboardData = e.clipboardData;

		// Check for images in clipboard
		if (clipboardData.files.length > 0) {
			e.preventDefault();
			const files = Array.from(clipboardData.files);
			files.forEach((file) => {
				if (file.type.startsWith('image/')) {
					const reader = new FileReader();
					reader.onload = (event) => {
						if (event.target?.result) {
							setImages((prev) => [...prev, event.target!.result as string]);
						}
					};
					reader.readAsDataURL(file);
				}
			});
		}
	};

	const handleAdd = () => {
		// Add note logic here
		if (editorRef.current) {
			editorRef.current.innerText = '';
		}
		setImages([]);
		window.close();
	};

	const toggleDarkMode = () => {
		setDarkMode(!darkMode);
	};

	return (
		<div className={`popup-container ${darkMode ? 'dark' : ''}`}>
			<div className="editor-row">
				<button className="theme-btn" onClick={toggleDarkMode}>
					{darkMode ? ' ' : ' '}
				</button>
				<div
					ref={editorRef}
					className="editor-box"
					contentEditable
					onPaste={handlePaste}
					data-placeholder=" "
				/>
				<button className="add-btn" onClick={handleAdd}></button>
			</div>
			{images.length > 0 && (
				<span className="image-indicator">image pasted</span>
			)}
			<p
				onClick={(e: React.MouseEvent<HTMLParagraphElement>) => {
					const el = e.currentTarget as HTMLParagraphElement;
					const now = Date.now();
					const last = Number(el.dataset.lastTap || '0');
					let count = Number(el.dataset.tapCount || '0');

					// reset if taps are too far apart
					if (now - last > 600) count = 0;

					count++;
					el.dataset.tapCount = String(count);
					el.dataset.lastTap = String(now);

					// triple tap -> close popup
					if (count === 3) {
						window.close();
					}

					// clear this tap count after a short timeout
					setTimeout(() => {
						if (Number(el.dataset.tapCount) === count) {
							el.dataset.tapCount = '0';
						}
					}, 700);
				}}
				onDoubleClick={(e: React.MouseEvent<HTMLParagraphElement>) => {
					const el = e.currentTarget as HTMLParagraphElement;
					el.innerText = answer;
					setTimeout(() => {
						el.innerText = faker;
					}, 2000);
				}}
				style={{
					color: 'gray',
					cursor: 'pointer',
				}}
			>
				{faker}
			</p>
		</div>
	);
};
