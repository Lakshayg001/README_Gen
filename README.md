# README_Gen 🎨🤖

**AI-Powered Documentation Architect**

`README_Gen` is a sleek, single-file React component designed to instantly generate professional, comprehensive `README.md` files for your projects using the power of Google's Gemini AI. Forget wrestling with Markdown syntax and structure—just plug in your project details, configure your extras, and let the AI do the heavy lifting!

---

## ✨ Features

- **Gemini Powered**: Uses Google's state-of-the-art Gemini 2.5 Flash model (or any Gemini model you prefer) to intelligently generate a full `README.md`, including features, tech stack, and usage instructions.
- **Single-File Component**: Perfectly encapsulated in a single `ReadmeGenerator.jsx` file. All styling (Tailwind CSS) and Markdown parsing (Marked.js) dependencies are lazily loaded via CDNs—no complex `.json` or CSS configurations needed!
- **Dark Industrial UI**: A beautiful "hacker IDE meets SaaS" aesthetic, featuring customized JetBrains Mono fonts, animated scanline background textures, and an awesome spin-gradient border effect!
- **Live Markdown Preview**: Offers a side-by-side split screen comparing raw Markdown to its rendered HTML equivalent.
- **Copy & Download**: Easy one-click buttons to copy the generated raw Markdown directly to your clipboard or instantly download it as a `README.md` file.

---

## 🚀 Quick Start

### 1. Requirements

Since this project leverages Google's Generative AI, you'll need a free Gemini API key:
- Get one from [Google AI Studio](https://aistudio.google.com/app/apikey)

### 2. Setup

If you are dropping this into an existing project (like Vite or Next.js), you just need the `ReadmeGenerator.jsx` file.

To run this specific Vite environment:

```bash
# Clone or open the repository
cd readme_generator

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

### 3. Environment Variables

Create a `.env` file at the root of your project directory (right next to your `package.json`).

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

*(Note: Since we are using Vite, the prefix `VITE_` is required so the variable is exposed securely to the frontend during local development).*

Ensure you **restart your development server** after modifying `.env`.

---

## 🛠️ Tech Stack

- **[React](https://react.dev/)**: Frontend framework
- **[Vite](https://vitejs.dev/)**: Ultra-fast build tool
- **[Tailwind CSS](https://tailwindcss.com/)**: Utility-first CSS framework (Injected via CDN)
- **[Marked.js](https://marked.js.org/)**: Markdown parser and compiler (Injected via CDN)
- **[Google Gemini API](https://ai.google.dev/)**: The AI Brain used to construct the Markdown 

---

## 💡 How It Works

1. **Input Your Details**: Fill in the form asking for your project name, a short description, the tech stack you used, and any specific installation/usage instructions you'd like highlighted.
2. **Toggle the Extras**: Want badges? An FAQ placeholder? Just check the boxes on the right-hand panel! You can also select which Gemini model you'd like to use.
3. **Generate**: Upon clicking the generation button, a detailed prompt is dynamically constructed in the background and sent to the Gemini API endpoint.
4. **Result**: Your generated Markdown slides into view. You can review the code itself, peek at the visual preview, and then instantly copy or download it.

---

## 📝 License

This project is licensed under the MIT License. Feel free to use and modify it for your own developers' tools.
