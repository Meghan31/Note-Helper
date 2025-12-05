const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

const PROMPT =
	'Answer the following question in the Text or Image and just only give the answer from the options, if it is multiple choice then give all the correct answers and no explanation or description is needed';

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
	if (request.action === 'getAnswer') {
		const { text, imageBase64 } = request;

		// Set loading state
		chrome.storage.local.set({ isLoading: true });

		getAnswerFromOpenAI(text, imageBase64)
			.then((answer) => {
				chrome.storage.local.set({ savedAnswer: answer, isLoading: false });
				sendResponse({ success: true, answer });
			})
			.catch((error) => {
				chrome.storage.local.set({
					savedAnswer: 'Error getting answer',
					isLoading: false,
				});
				sendResponse({ success: false, error: error.message });
			});

		// Return true to indicate we will send a response asynchronously
		return true;
	}
});

async function getAnswerFromOpenAI(
	text: string,
	imageBase64?: string
): Promise<string> {
	try {
		const messages: any[] = [
			{
				role: 'user',
				content: [],
			},
		];

		// Add the prompt
		messages[0].content.push({
			type: 'text',
			text: `${PROMPT}\n\n${text}`,
		});

		// Add image if available
		if (imageBase64) {
			messages[0].content.push({
				type: 'image_url',
				image_url: {
					url: imageBase64,
				},
			});
		}

		const response = await fetch('https://api.openai.com/v1/chat/completions', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${OPENAI_API_KEY}`,
			},
			body: JSON.stringify({
				model: imageBase64 ? 'gpt-4o' : 'gpt-4o-mini',
				messages: messages,
				max_tokens: 100,
			}),
		});

		const data = await response.json();
		if (data.choices && data.choices[0]?.message?.content) {
			return data.choices[0].message.content.trim();
		} else {
			return 'No answer found';
		}
	} catch (error) {
		console.error('Error calling OpenAI:', error);
		return 'Error getting answer';
	}
}

export {};
