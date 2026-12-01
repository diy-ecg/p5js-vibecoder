# p5.js Vibe Coder — User Manual

## Introduction

**p5.js** is a free, open-source JavaScript library built for visual and interactive programming in the browser. It makes it straightforward to draw graphics, animate simulations, and respond to mouse or keyboard input without having to deal with low-level web code.

With the official [p5.js Web Editor](https://editor.p5js.org/), you do not need to install a development environment on your computer—you write code on the left and see the result on the right. Because every sketch is plain JavaScript running in the browser, sharing your work is as simple as saving the sketch and sending someone a URL. Anyone with a web browser can open that link, run the visualization, or even tweak the code themselves—no downloads or setup required.

**p5.js Vibe Coder** is a browser extension that sits directly inside the p5.js Web Editor. You describe what you want to build or change in plain language, and the extension uses Google Gemini to write the JavaScript code, insert it into the editor, and start the sketch for you. It also includes a small chat drawer for short explanations and follow-up questions.

---

## 1. Installation

p5.js Vibe Coder works in **Google Chrome** and other Chromium-based browsers, including **Microsoft Edge**, **Brave**, **Opera**, **Vivaldi**, and **Arc**.

1. Open the extension page in the [Chrome Web Store](https://chromewebstore.google.com/detail/hepphlodjiibdknhgndjaephkccjigbo).
2. Click **Add to Chrome** (or the equivalent button in your browser) and confirm the prompt.
3. Optional: Pin the extension icon to your browser toolbar so you can reach the settings popup quickly at any time.

---

## 2. First-Time Setup (API Key)

The extension talks directly to Google's Gemini API using your own key. You do not need a paid plan to get started; Google AI Studio provides a free tier.

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey) and create an API key.
2. Open [editor.p5js.org](https://editor.p5js.org/).
3. Look for the small **p5.js Vibe Coder** pill floating on the page and click it (or press `Alt + V`).
4. Click the gear icon (`⚙`) in the top-right corner of the panel.
5. Paste your key into **Gemini API Key** and click **Check Models**. The dropdown below will populate with the Gemini models enabled for your account.

You can also enter the same settings by clicking the extension icon in your browser's toolbar. Your key stays in your browser's local storage and is only sent directly to Google's API endpoint when you submit a prompt.

---

## 3. Opening, Moving, and Hiding the Panel

When you load the p5.js Web Editor, the extension starts minimized as a small pill so it stays out of the way of your code and canvas.

- **Open or minimize:** Click the pill, click the `−` button in the panel header, or press `Alt + V`.
- **Move the panel:** Click and drag the dark title bar at the top of the panel. Your chosen position is remembered for the next session.

---

## 4. Writing and Editing Sketches

### Starting a new sketch
Type an idea into the text area and click **Vibe Code** (or press `Ctrl + Enter` on Windows/Linux, `Cmd + Enter` on macOS).

Example prompts that work well:
- *"Create an interactive pendulum simulation with sliders for length and gravity."*
- *"Build a Galton board that drops 200 balls through rows of pegs and plots the histogram at the bottom."*
- *"Draw a grid of arrows that always point toward the mouse cursor."*

The extension writes the code directly into the p5.js editor. If **Auto-Start** (the switch above the text box) is enabled, the sketch starts running automatically. Turn **Auto-Start** off if you prefer to read through the code first and hit the editor's Play button yourself.

### Modifying an existing sketch
You do not need to copy and paste your code into the prompt box. Whenever you submit an instruction, the extension reads whatever is currently in the editor and sends it along as context.

You can refine a sketch step by step:
1. *"Slow the animation down by half."*
2. *"Change the background to dark gray and make the balls neon yellow."*
3. *"Add a reset button below the canvas."*

After each successful generation, the text box clears itself so you can type the next change right away.

---

## 5. Using the Chat & Explanations Drawer

By default, the assistant does two things when you ask for code: it puts the runnable JavaScript straight into the editor, and it writes a brief note (usually one to three sentences) explaining what it built or changed.

Those notes live in the **Chat & Explanations** drawer:
- Click the chat pill on the left (`New Chat` / `Chat (N rounds)`) or the speech-bubble icon (`💬`) to expand or collapse the drawer.
- If the drawer is closed when a new note arrives, a small green dot appears on the speech-bubble button.
- Each reply carries a small tag showing whether it updated the editor (**Code updated**) or just answered a question (**Answer**).

### Asking questions without changing your code
You can use the same input field to ask general questions about math, physics, or p5.js functions—for example:
- *"Why did you use `lerp()` here instead of adding a fixed speed?"*
- *"How does Perlin noise differ from `random()` in p5.js?"*
- *"What does `push()` and `pop()` do in my current sketch?"*

When no code change is needed, the drawer opens automatically with the answer and your sketch in the editor remains untouched.

### Resetting the conversation
The extension remembers the last 5 exchanges so follow-up instructions make sense. When you switch to a completely different project, click the `×` inside the green `Chat (...)` pill (or **Clear** inside the chat drawer) so old context does not bleed into your new sketch.

---

## 6. Sharing Your Results

Once you are happy with a sketch in the p5.js Web Editor, you can share it directly via a link:

1. Log in to your free account at [editor.p5js.org](https://editor.p5js.org/) and save your sketch (`File → Save` or `Ctrl + S` / `Cmd + S`).
2. Open `File → Share`.
3. Copy one of the generated links:
   - **Edit:** Opens both the code and the running sketch so others can inspect or modify it.
   - **Fullscreen / Present:** Opens only the running visualization—useful for slides, handouts, or demos.
   - **Embed:** Provides an HTML `<iframe>` snippet to embed the live sketch into a website or learning platform.

Recipients do not need p5.js Vibe Coder or a Gemini API key to view and interact with your shared sketch.

---

## 7. Fixing Console Errors

If a sketch throws a syntax or runtime error in the p5.js console, the extension catches it and displays a small warning banner inside the panel.

1. Click **Insert into Prompt** on the banner (or the **Insert Error** button in the bottom-right corner of the panel).
2. The error message is pasted into the prompt box with a short instruction to fix it.
3. Press `Ctrl + Enter` (`Cmd + Enter`) to let Gemini repair the code.

---

## 8. Undo and Prompt History

- **Undo (`↩ Undo`):** Restores the previous version of your code in the editor. The extension keeps up to 20 versions in memory for the current tab. Undoing also removes the last turn from the chat history so the model stays in sync with the code you actually see.
- **Prompt History (`History`):** Your last 50 prompts are stored locally. Click **History** to browse and reload older prompts, or place your cursor in an empty prompt box and use the `↑` and `↓` arrow keys to cycle through them.

---

## 9. Settings Reference

Click the gear icon (`⚙`) in the panel header to adjust settings:

| Setting | What it does |
| :--- | :--- |
| **Gemini API Key** | Your Google AI Studio key. Click the eye icon to show or hide it. |
| **Gemini Model** | Choose which Gemini model to use. Click **Check Models** to refresh the list from Google. If your chosen model is busy or hits a rate limit, the extension retries briefly and then falls back to another available model. The small tag next to the title shows which model answered. |
| **Language / Sprache** | Switches between English and German for both the interface and the assistant's explanations. |
| **Max Output Tokens** | Limits how long a single generated sketch can be: `8,192`, `16,384` (recommended), `32,768`, or `65,536`. Increase this if you are working on long simulations. |

---

## 10. Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + Enter` / `Cmd + Enter` | Send prompt |
| `Alt + V` | Show or minimize the floating panel |
| `↑` / `↓` (in empty prompt box) | Browse previous prompts |

---

## 11. Troubleshooting

**A long sketch got cut off halfway through**  
Because the model returns the complete sketch each time, very large files can hit the output token limit. You will see a truncation warning in the status bar and a **Truncated** badge in the chat drawer. Click **Undo** to get your working version back, then open **Settings (`⚙`)** and raise **Max Output Tokens** to `32,768` or `65,536`. For very large projects, splitting helper classes into separate files in the p5.js Web Editor's left sidebar also helps keep `sketch.js` manageable.

**"The extension was updated. Please reload this page."**  
If your browser updates the extension in the background while you already have `editor.p5js.org` open, the old page script loses its connection. Save your sketch if needed and refresh the browser tab (`F5` / `Cmd + R`).

**Code could not be inserted automatically**  
If the p5.js editor hasn't finished loading or the editor area isn't active, the extension copies the generated code to your clipboard instead so nothing is lost. Click into the editor and paste it manually with `Ctrl + V` (`Cmd + V`).

**Rate-limit (HTTP 429) or overloaded model errors**  
Free-tier Gemini keys have per-minute request limits. The extension automatically retries and tries fallback models, but if all models are currently busy, wait 15–30 seconds and submit again.

---

## 12. Privacy Note

p5.js Vibe Coder does not run any backend servers, analytics, or tracking. Your API key, settings, and prompt history stay inside your browser's local storage. Prompts and editor code are sent directly from your browser to Google's Gemini API (`generativelanguage.googleapis.com`). Uninstalling the extension removes all locally stored data.
