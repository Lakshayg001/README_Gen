import React, { useState, useEffect } from 'react';

const ReadmeGenerator = () => {
  useEffect(() => {
    if (!document.getElementById('tailwind-cdn')) {
      const script = document.createElement('script');
      script.id = 'tailwind-cdn';
      script.src = 'https://cdn.tailwindcss.com';
      document.head.appendChild(script);

      script.onload = () => {
        window.tailwind.config = {
          theme: {
            extend: {
              colors: {
                charcoal: '#0d0d0d',
                cyan_accent: '#00f5d4',
                amber_high: '#f4a261',
                dark_card: '#1a1a1a',
                border_grey: '#333333'
              },
              fontFamily: {
                mono: ['"JetBrains Mono"', 'monospace'],
                sans: ['"Syne"', 'sans-serif'],
              },
              animation: {
                'slide-up': 'slideUp 0.5s ease-out forwards',
                'fade-in': 'fadeIn 0.5s ease-out forwards',
              },
              keyframes: {
                slideUp: {
                  '0%': { opacity: 0, transform: 'translateY(20px)' },
                  '100%': { opacity: 1, transform: 'translateY(0)' },
                },
                fadeIn: {
                  '0%': { opacity: 0 },
                  '100%': { opacity: 1 },
                },
              }
            }
          }
        };
      };
    }

    if (!document.getElementById('marked-cdn')) {
      const script = document.createElement('script');
      script.id = 'marked-cdn';
      script.src = 'https://cdn.jsdelivr.net/npm/marked/marked.min.js';
      document.head.appendChild(script);
    }

    if (!document.getElementById('google-fonts')) {
      const link = document.createElement('link');
      link.id = 'google-fonts';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Syne:wght@400;700&display=swap';
      document.head.appendChild(link);
    }

    if (!document.getElementById('texture-style')) {
      const style = document.createElement('style');
      style.id = 'texture-style';
      style.innerHTML = `
        .scanline-bg {
          position: relative;
        }
        .scanline-bg::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.1) 50%);
          background-size: 100% 4px;
          pointer-events: none;
          z-index: 50;
        }
        .markdown-preview h1, .markdown-preview h2, .markdown-preview h3 {
          font-family: 'Syne', sans-serif;
          color: #00f5d4;
          margin-top: 1rem;
          margin-bottom: 0.5rem;
        }
        .markdown-preview h1 { font-size: 2rem; border-bottom: 1px solid #333; padding-bottom: 0.3rem;}
        .markdown-preview h2 { font-size: 1.5rem; }
        .markdown-preview p { margin-bottom: 1rem; }
        .markdown-preview pre {
          background-color: #111;
          padding: 1rem;
          border-radius: 0.25rem;
          overflow-x: auto;
          border: 1px solid #333;
        }
        .markdown-preview code { color: #f4a261; }
        .markdown-preview ul { list-style-type: disc; padding-left: 2rem; margin-bottom: 1rem; }
        .markdown-preview a { color: #00f5d4; text-decoration: underline; }
      `;
      document.head.appendChild(style);
    }
  }, []);

  // ✅ FIX: Read API key from Vite env variable (no UI input needed)
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  const [formData, setFormData] = useState({
    projectName: '',
    description: '',
    techStack: '',
    features: '',
    installation: '',
    usage: '',
    license: 'None',
    githubUser: ''
  });

  const [extras, setExtras] = useState({
    badges: false,
    contributing: false,
    screenshots: false,
    roadmap: false,
    faq: false
  });

  // ✅ FIX: Default model changed to working gemini-2.0-flash
  const [model, setModel] = useState('gemini-2.5-flash');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const promptText = `Generate a professional, well-structured README.md for the following project.
Project Name: ${formData.projectName}
Description: ${formData.description}
Tech Stack: ${formData.techStack}
Key Features: ${formData.features}
Installation Steps: ${formData.installation}
Usage Instructions: ${formData.usage}
License: ${formData.license}
GitHub Username: ${formData.githubUser}

Extras to include:
${extras.badges ? '- Badges (shields.io)' : ''}
${extras.contributing ? '- Contributing section' : ''}
${extras.screenshots ? '- Screenshots section placeholder' : ''}
${extras.roadmap ? '- Roadmap section' : ''}
${extras.faq ? '- FAQ section' : ''}

Output only raw Markdown content describing this project, formatted like a real open-source README.md file. Use proper Markdown syntax.`;

  const tokenCount = Math.ceil(promptText.length / 4);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleExtraChange = (name) => {
    setExtras(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const handleReset = () => {
    setFormData({
      projectName: '',
      description: '',
      techStack: '',
      features: '',
      installation: '',
      usage: '',
      license: 'None',
      githubUser: ''
    });
    setExtras({
      badges: false,
      contributing: false,
      screenshots: false,
      roadmap: false,
      faq: false
    });
    setOutput('');
    setErrorMsg('');
  };

  const generateReadme = async () => {
    if (!formData.projectName || !formData.description) {
      setErrorMsg("Please provide at least a Project Name and Description.");
      return;
    }

    // ✅ FIX: Friendly error if .env key is missing
    if (!apiKey) {
      setErrorMsg("API key not found! Add VITE_GEMINI_API_KEY=your_key to your .env file and restart the dev server (Ctrl+C → npm run dev).");
      return;
    }

    setLoading(true);
    setOutput('');
    setErrorMsg('');

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: promptText }]
            }],
            generationConfig: {
              maxOutputTokens: 2048,
            }
          })
        }
      );

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error?.message || `Failed with status ${response.status}`);
      }

      const data = await response.json();
      if (data.candidates && data.candidates.length > 0) {
        setOutput(data.candidates[0].content.parts[0].text);
      } else {
        throw new Error("No content received from AI.");
      }
    } catch (err) {
      setErrorMsg(`Generation failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([output], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'README.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-charcoal text-gray-300 font-mono scanline-bg pt-10 pb-20 px-4 md:px-8 overflow-x-hidden selection:bg-cyan_accent selection:text-charcoal relative">
      <div className="max-w-[860px] mx-auto animate-fade-in relative z-10">

        {/* Header Section */}
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-sans font-bold text-white mb-3 tracking-wide">
            <span className="text-cyan_accent">~/</span> README<span className="text-amber_high">_Gen</span>
          </h1>
          <div className="inline-block relative">
            <p className="text-sm md:text-base text-gray-400">AI-Powered Documentation Architect</p>
            <div className="h-[2px] w-full bg-gradient-to-r from-cyan_accent via-amber_high to-cyan_accent absolute -bottom-1 left-0 rounded-full opacity-70"></div>
          </div>
        </header>

        {/* ✅ API Key status indicator — shows if env key is loaded */}
        <div className={`mb-6 px-4 py-2 rounded text-xs flex items-center gap-2 border font-mono ${apiKey
          ? 'border-green-500/30 bg-green-500/10 text-green-400'
          : 'border-red-500/30 bg-red-500/10 text-red-400'
          }`}>
          <span>{apiKey ? '🟢' : '🔴'}</span>
          <span>
            {apiKey
              ? `VITE_GEMINI_API_KEY loaded ✓  (${apiKey.slice(0, 6)}...${apiKey.slice(-4)})`
              : 'VITE_GEMINI_API_KEY not found — add it to .env and restart dev server'}
          </span>
        </div>

        {/* Main Card with Animated Gradient Border */}
        <div className="relative rounded-xl p-[2px] mb-10 overflow-hidden bg-border_grey group">
          <div className="absolute inset-[-50%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0%,#00f5d4_25%,transparent_50%,#f4a261_75%,transparent_100%)] opacity-30 group-hover:opacity-100 transition-opacity duration-500 rounded-full shadow-[0_0_15px_rgba(0,245,212,0.5)]"></div>

          <div className="relative bg-dark_card rounded-[10px] p-6 md:p-8 md:flex md:gap-8 shadow-2xl z-10 h-full backdrop-blur-sm">

            {/* Input Form Column (Left) */}
            <div className="flex-1 space-y-5">
              <div>
                <label className="block text-xs font-sans text-cyan_accent uppercase tracking-wider mb-1">Project Name *</label>
                <input
                  type="text" name="projectName" value={formData.projectName} onChange={handleInputChange}
                  className="w-full bg-[#111] border border-[#333] focus:border-cyan_accent outline-none px-3 py-2 rounded text-sm text-white placeholder-gray-600 transition-colors"
                  placeholder="e.g. Apollo Engine"
                />
              </div>

              <div>
                <label className="block text-xs font-sans text-cyan_accent uppercase tracking-wider mb-1">Short Description *</label>
                <textarea
                  name="description" value={formData.description} onChange={handleInputChange}
                  rows={2}
                  className="w-full bg-[#111] border border-[#333] focus:border-cyan_accent outline-none px-3 py-2 rounded text-sm text-white placeholder-gray-600 transition-colors resize-none"
                  placeholder="A lightning-fast framework for building..."
                />
              </div>

              <div>
                <label className="block text-xs font-sans text-cyan_accent uppercase tracking-wider mb-1">Tech Stack</label>
                <input
                  type="text" name="techStack" value={formData.techStack} onChange={handleInputChange}
                  className="w-full bg-[#111] border border-[#333] focus:border-cyan_accent outline-none px-3 py-2 rounded text-sm text-white placeholder-gray-600 transition-colors"
                  placeholder="React, Node.js, MongoDB"
                />
              </div>

              <div>
                <label className="block text-xs font-sans text-amber_high uppercase tracking-wider mb-1">Key Features</label>
                <textarea
                  name="features" value={formData.features} onChange={handleInputChange}
                  rows={3}
                  className="w-full bg-[#111] border border-[#333] focus:border-amber_high outline-none px-3 py-2 rounded text-sm text-white placeholder-gray-600 transition-colors resize-none"
                  placeholder="Comma-separated or bullet points"
                />
              </div>

              <div>
                <label className="block text-xs font-sans text-amber_high uppercase tracking-wider mb-1">Installation Steps</label>
                <textarea
                  name="installation" value={formData.installation} onChange={handleInputChange}
                  rows={2}
                  className="w-full bg-[#111] border border-[#333] focus:border-amber_high outline-none px-3 py-2 rounded text-sm text-white placeholder-gray-600 transition-colors resize-none"
                  placeholder="npm install..."
                />
              </div>

              <div>
                <label className="block text-xs font-sans text-amber_high uppercase tracking-wider mb-1">Usage Instructions</label>
                <textarea
                  name="usage" value={formData.usage} onChange={handleInputChange}
                  rows={2}
                  className="w-full bg-[#111] border border-[#333] focus:border-amber_high outline-none px-3 py-2 rounded text-sm text-white placeholder-gray-600 transition-colors resize-none"
                  placeholder="import { module } from 'apollo-engine';"
                />
              </div>
            </div>

            {/* Extras Column (Right) */}
            <div className="flex-1 mt-8 md:mt-0 space-y-6 form-right-col">

              <div className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-sans text-gray-400 uppercase tracking-wider mb-1">License</label>
                  <select
                    name="license" value={formData.license} onChange={handleInputChange}
                    className="w-full bg-[#111] border border-[#333] focus:border-gray-400 outline-none px-3 py-2 rounded text-sm text-white appearance-none cursor-pointer"
                  >
                    <option value="None">None</option>
                    <option value="MIT">MIT</option>
                    <option value="Apache 2.0">Apache 2.0</option>
                    <option value="GPL-3.0">GPL-3.0</option>
                    <option value="ISC">ISC</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-sans text-gray-400 uppercase tracking-wider mb-1">GitHub Username</label>
                  <input
                    type="text" name="githubUser" value={formData.githubUser} onChange={handleInputChange}
                    className="w-full bg-[#111] border border-[#333] focus:border-gray-400 outline-none px-3 py-2 rounded text-sm text-white placeholder-gray-600 transition-colors"
                    placeholder="e.g. torvalds"
                  />
                </div>

                {/* ✅ FIX: Updated model list — deprecated models removed */}
                <div>
                  <label className="block text-xs font-sans text-cyan_accent uppercase tracking-wider mb-1">Gemini Model</label>
                  <select
                    value={model} onChange={(e) => setModel(e.target.value)}
                    className="w-full bg-[#111] border border-[#333] focus:border-cyan_accent outline-none px-3 py-2 rounded text-sm text-white appearance-none cursor-pointer"
                  >
                    <option value="gemini-2.5-flash">Gemini 2.5 Flash ⭐ (Recommended)</option>
                    <option value="gemini-2.5-flash-lite">Gemini 2.5 Flash Lite (Most Quota)</option>
                    <option value="gemini-2.5-pro">Gemini 2.5 Pro (Most Capable)</option>
                  </select>
                </div>
              </div>

              <div className="bg-[#111] border border-[#222] rounded p-4">
                <label className="block text-xs font-sans text-cyan_accent uppercase tracking-wider mb-3">Extras to include</label>
                <div className="space-y-3 text-sm">
                  {Object.entries(extras).map(([key, value]) => (
                    <div key={key} className="flex items-center group cursor-pointer" onClick={() => handleExtraChange(key)}>
                      <div className={`w-4 h-4 rounded-sm border flex items-center justify-center mr-3 transition-colors ${value ? 'bg-cyan_accent border-cyan_accent' : 'border-gray-600 group-hover:border-cyan_accent'}`}>
                        {value && <span className="text-charcoal text-xs font-bold w-full h-full text-center leading-[14px]">✓</span>}
                      </div>
                      <span className={`capitalize ${value ? 'text-white' : 'text-gray-400'}`}>
                        {key === 'badges' ? 'Badges (shields.io)' : key === 'screenshots' ? 'Screenshots Placeholder' : key}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons & Info */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-3 text-xs text-gray-500">
                  <span>Prompt size: ~{tokenCount} tokens</span>
                  <button onClick={handleReset} className="text-gray-400 hover:text-amber_high underline decoration-gray-600 transition-colors">Reset form</button>
                </div>

                <button
                  onClick={generateReadme}
                  disabled={loading}
                  className="w-full bg-cyan_accent hover:bg-[#00e0c2] text-charcoal font-bold py-3 px-4 rounded font-sans tracking-wide uppercase transition-all shadow-[0_0_10px_rgba(0,245,212,0.3)] hover:shadow-[0_0_20px_rgba(0,245,212,0.5)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed group flex justify-center items-center"
                >
                  {loading ? (
                    <>
                      <span className="inline-block animate-pulse mr-2">_</span>
                      Generating...
                    </>
                  ) : 'Generate README'}
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* Error Output */}
        {errorMsg && (
          <div className="animate-slide-up mb-8 bg-black/50 border border-red-500/50 rounded-lg p-4 text-red-400 text-sm">
            <p className="font-bold mb-1">&gt; ERROR_ENCOUNTERED</p>
            <p style={{ whiteSpace: 'pre-wrap' }}>{errorMsg}</p>
          </div>
        )}

        {/* Success Output Section */}
        {output && (
          <div className="animate-slide-up bg-dark_card border border-border_grey rounded-xl shadow-2xl overflow-hidden mt-10">
            <div className="bg-[#111] px-4 py-3 flex justify-between items-center border-b border-[#222]">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
              </div>
              <span className="text-xs text-gray-500 font-sans tracking-wider uppercase">Output.md</span>
              <div className="flex gap-3">
                <button
                  onClick={handleCopy}
                  className={`text-xs transition-colors flex items-center gap-1 ${copied ? 'text-green-400' : 'text-cyan_accent hover:text-white'}`}
                >
                  <span>📋</span> {copied ? 'Copied!' : 'Copy'}
                </button>
                <button onClick={handleDownload} className="text-xs text-amber_high hover:text-white transition-colors flex items-center gap-1">
                  <span>⬇️</span> Download
                </button>
              </div>
            </div>

            <div className="p-0 md:flex flex-col md:flex-row h-auto max-h-[800px] overflow-hidden">
              {/* Raw Markdown */}
              <div className="flex-1 p-4 md:p-6 bg-[#0a0a0a] overflow-y-auto max-h-[400px] md:max-h-[800px] border-b md:border-b-0 md:border-r border-[#222] custom-scrollbar">
                <pre className="text-xs md:text-sm text-gray-300 whitespace-pre-wrap break-words leading-relaxed">
                  {output}
                </pre>
              </div>

              {/* Rendered Markdown Preview */}
              <div
                className="flex-1 p-4 md:p-6 bg-[#161616] overflow-y-auto max-h-[400px] md:max-h-[800px] markdown-preview custom-scrollbar text-gray-300 text-sm"
                dangerouslySetInnerHTML={{ __html: window.marked ? window.marked.parse(output) : '<p>Loading preview renderer...</p>' }}
              />
            </div>
          </div>
        )}

      </div>

      {/* Scrollbar styling */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #111; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #00f5d4; }
      `}} />
    </div>
  );
};

export default ReadmeGenerator;