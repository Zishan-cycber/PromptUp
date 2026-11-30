// import { useEffect, useMemo, useState } from 'react'
// import {
//   Activity, ArrowUpRight, Bot, Check, ChevronDown, Clock3, Copy, Cpu,
//   FileText, History, Layers3, LoaderCircle, Menu, MessageSquareText,
//   Plus, Send, Settings2, Sparkles, Trash2, Zap
// } from 'lucide-react'
// import { comparePrompts, deleteHistoryItem, getHistory, getHistoryItem, getProviders } from './api'

// const labels = { gemini: 'Gemini', groq: 'Groq' }
// const descriptions = {
//   gemini: 'Google · Gemini model',
//   groq: 'Groq · Llama model'
// }

// function App() {
//   const [providers, setProviders] = useState({})
//   const [selected, setSelected] = useState(['gemini', 'groq'])
//   const [prompt, setPrompt] = useState('')
//   const [results, setResults] = useState([])
//   const [history, setHistory] = useState([])
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState('')
//   const [activeTab, setActiveTab] = useState('workspace')
//   const [copied, setCopied] = useState('')

//   const readyCount = useMemo(() => Object.values(providers).filter(p => p.configured).length, [providers])

//   async function refresh() {
//     try {
//       const [p, h] = await Promise.all([getProviders(), getHistory()])
//       setProviders(p)
//       setHistory(h)
//       setSelected(current => current.filter(key => p[key]?.configured).length
//         ? current.filter(key => p[key]?.configured)
//         : Object.keys(p).filter(key => p[key]?.configured))
//     } catch (e) {
//       setError('Cannot connect to PromptUp backend. Start Spring Boot on port 8080.')
//     }
//   }

//   useEffect(() => { refresh() }, [])

//   function toggleProvider(key) {
//     if (!providers[key]?.configured) return
//     setSelected(current => current.includes(key)
//       ? current.filter(item => item !== key)
//       : [...current, key])
//   }

//   async function runCompare(e) {
//     e?.preventDefault()
//     if (!prompt.trim()) return setError('Write a prompt before comparing.')
//     if (!selected.length) return setError('Configure and select at least one AI provider.')
//     setError('')
//     setLoading(true)
//     setResults([])
//     setActiveTab('workspace')
//     try {
//       const data = await comparePrompts({ prompt: prompt.trim(), providers: selected })
//       setResults(data.results || [])
//       const h = await getHistory()
//       setHistory(h)
//     } catch (e) {
//       setError(e.message)
//     } finally {
//       setLoading(false)
//     }
//   }

//   async function openHistory(id) {
//     try {
//       const item = await getHistoryItem(id)
//       setPrompt(item.prompt)
//       setResults(item.results || [])
//       setActiveTab('workspace')
//       setError('')
//     } catch (e) { setError(e.message) }
//   }

//   async function removeHistory(id) {
//     try {
//       await deleteHistoryItem(id)
//       setHistory(items => items.filter(item => item.id !== id))
//     } catch (e) { setError(e.message) }
//   }

//   async function copyText(text, id) {
//     try {
//       await navigator.clipboard.writeText(text)
//       setCopied(id)
//       setTimeout(() => setCopied(''), 1400)
//     } catch { setError('Clipboard access was blocked by your browser.') }
//   }

//   function newChat() {
//     setPrompt('')
//     setResults([])
//     setError('')
//     setActiveTab('workspace')
//   }

//   return (
//     <div className="app-shell">
//       <aside className="sidebar">
//         <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><span>prompt<span className="brand-accent">up</span></span><span className="beta">BETA</span></div>
//         <button className="new-chat" onClick={newChat}><Plus size={17}/> New comparison</button>
//         <div className="side-label">WORKSPACE</div>
//         <button className={`nav-item ${activeTab === 'workspace' ? 'active' : ''}`} onClick={() => setActiveTab('workspace')}><Layers3 size={17}/> AI Playground</button>
//         <button className={`nav-item ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}><History size={17}/> History <span className="nav-count">{history.length}</span></button>
//         <div className="side-label recent-label">RECENT COMPARISONS</div>
//         <div className="recent-list">
//           {history.slice(0, 6).map(item => <button className="recent-item" key={item.id} onClick={() => openHistory(item.id)} title={item.prompt}><MessageSquareText size={14}/><span>{item.prompt}</span></button>)}
//           {!history.length && <p className="empty-recent">Your saved comparisons will appear here.</p>}
//         </div>
//         <div className="sidebar-bottom">
//           <div className="status-card"><div className="status-top"><span className="status-dot"/><span>System status</span><span className="status-live">LIVE</span></div><p>{readyCount} AI provider{readyCount === 1 ? '' : 's'} configured</p></div>
//           <div className="profile"><div className="avatar">PU</div><div><strong>PromptUp Workspace</strong><small>Personal workspace</small></div><Settings2 size={17} className="profile-settings"/></div>
//         </div>
//       </aside>

//       <main className="main">
//         <header className="topbar">
//           <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{activeTab === 'history' ? 'History' : 'AI Playground'}</strong></div>
//           <div className="top-actions"><span className="secure-label"><span className="status-dot"/> API connection</span><button className="icon-button" title="Workspace menu"><Menu size={18}/></button></div>
//         </header>

//         {activeTab === 'history' ? (
//           <section className="history-page">
//             <div className="eyebrow"><History size={14}/> YOUR WORKSPACE</div>
//             <h1>Comparison history</h1><p className="page-subtitle">Pick up where you left off. Your latest comparisons are saved locally in your PromptUp database.</p>
//             <div className="history-table">
//               {history.map(item => <div className="history-row" key={item.id}><div className="history-icon"><MessageSquareText size={18}/></div><button className="history-prompt" onClick={() => openHistory(item.id)}>{item.prompt}</button><span className="history-date">{new Date(item.createdAt).toLocaleString()}</span><button className="icon-button danger-hover" onClick={() => removeHistory(item.id)} title="Delete"><Trash2 size={16}/></button></div>)}
//               {!history.length && <div className="empty-state"><History size={30}/><h3>No comparisons yet</h3><p>Run your first prompt to build your history.</p><button className="primary-button" onClick={newChat}>Start comparing <ArrowUpRight size={16}/></button></div>}
//             </div>
//           </section>
//         ) : (
//           <section className="workspace">
//             <div className="hero">
//               <div className="eyebrow"><span className="eyebrow-line"/> MULTI-MODEL AI WORKSPACE <span className="eyebrow-pill">✦ BUILT FOR THINKERS</span></div>
//               <h1>One prompt.<br/><span>Multiple perspectives.</span></h1>
//               <p className="hero-copy">Compare leading AI models side by side. Find better answers, faster decisions, and the right perspective for every idea.</p>
//             </div>

//             <div className="composer-card">
//               <div className="composer-heading"><div><span className="section-kicker">01 / YOUR PROMPT</span><h2>What do you want to explore?</h2></div><span className="prompt-hint"><Zap size={13}/> One prompt, many answers</span></div>
//               <form onSubmit={runCompare}>
//                 <textarea value={prompt} onChange={e => setPrompt(e.target.value)} maxLength={5000} placeholder="Ask a question, explore an idea, write code, or solve a problem..." />
//                 <div className="composer-footer"><span>{prompt.length.toLocaleString()} / 5,000 characters</span><button className="run-button" type="submit" disabled={loading}><span>{loading ? 'Comparing models' : 'Run comparison'}</span>{loading ? <LoaderCircle size={16} className="spin"/> : <Send size={15}/>}</button></div>
//               </form>
//             </div>

//             <div className="model-section">
//               <div className="section-title"><div><span className="section-kicker">02 / MODEL SELECTION</span><h2>Choose your AI models <span className="selected-count">{selected.length} selected</span></h2></div><span className="parallel-note"><Activity size={14}/> Run in parallel</span></div>
//               <div className="model-grid">
//                 {Object.entries(providers).map(([key, provider]) => {
//                   const active = selected.includes(key)
//                   return <button key={key} className={`model-card ${active ? 'model-selected' : ''} ${!provider.configured ? 'model-disabled' : ''}`} onClick={() => toggleProvider(key)} disabled={!provider.configured}>
//                     <div className={`model-logo ${key}`}>{key === 'gemini' ? <Sparkles size={19}/> : <Zap size={19}/>}</div>
//                     <div className="model-info"><strong>{provider.name}</strong><small>{descriptions[key] || provider.model}</small></div>
//                     <div className={`check-circle ${active ? 'checked' : ''}`}>{active && <Check size={13}/>}</div>
//                     {!provider.configured && <span className="not-configured">API KEY NEEDED</span>}
//                   </button>
//                 })}
//                 {!Object.keys(providers).length && <div className="model-loading">Loading provider configuration…</div>}
//               </div>
//               <p className="provider-footnote">Only configured providers can be selected. Add provider keys in the backend environment file.</p>
//             </div>

//             {error && <div className="error-banner">{error}</div>}

//             {(loading || results.length > 0) && <div className="results-section">
//               <div className="section-title results-title"><div><span className="section-kicker">03 / THE RESULTS</span><h2>Model responses</h2></div>{!loading && <span className="parallel-note"><Check size={14}/> Comparison complete</span>}</div>
//               {loading && <div className="loading-panel"><LoaderCircle className="spin" size={24}/><div><strong>Thinking across models…</strong><span>Responses will appear as the comparison completes.</span></div></div>}
//               <div className="results-grid">
//                 {results.map((result, index) => <article className="result-card" key={`${result.provider}-${index}`}>
//                   <div className="result-head"><div className={`model-logo small ${result.provider}`}>{result.provider === 'gemini' ? <Sparkles size={16}/> : <Zap size={16}/>}</div><div className="result-name"><strong>{labels[result.provider] || result.provider}</strong><small>{result.status === 'success' ? 'Response received' : 'Request failed'}</small></div><span className={`result-status ${result.status}`}>{result.status === 'success' ? 'SUCCESS' : 'ERROR'}</span></div>
//                   <div className="result-body">{result.status === 'success' ? result.answer : (result.error || 'No response was returned.')}</div>
//                   <div className="result-foot"><span><Clock3 size={13}/> {(result.durationMs / 1000).toFixed(2)}s</span>{result.status === 'success' && <button onClick={() => copyText(result.answer, result.provider)}>{copied === result.provider ? <Check size={14}/> : <Copy size={14}/>} {copied === result.provider ? 'Copied' : 'Copy'}</button>}</div>
//                 </article>)}
//               </div>
//             </div>}

//             {!results.length && !loading && <div className="tip-row"><div className="tip-icon"><Cpu size={17}/></div><div><strong>Built for side-by-side thinking</strong><span>Choose your models, enter a prompt, and compare their answers in one clean workspace.</span></div><span className="tip-tag">PROMPTUP</span></div>}
//             <footer className="footer"><span>© 2026 PromptUp</span><span>Independent AI responses. Your choice, your insight.</span><span><span className="status-dot"/> All systems operational*</span></footer>
//           </section>
//         )}
//       </main>
//     </div>
//   )
// }

// export default App






























import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowUpRight, Bot, Check, Clock3, Copy, Cpu,
  History, Layers3, LoaderCircle, Menu, MessageSquareText,
  Plus, Send, Settings2, Sparkles, Trash2, Zap
} from 'lucide-react'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import {
  comparePrompts,
  deleteHistoryItem,
  getHistory,
  getHistoryItem,
  getProviders
} from './api'

// Provider names
const labels = {
  gemini: 'Google Gemini',
  groq: 'Groq',
  openai: 'ChatGPT',
  claude: 'Claude',
  openrouter: 'OpenRouter'
}

// Provider descriptions
const descriptions = {
  gemini: 'Google · Gemini model',
  groq: 'Groq · Llama model',
  openai: 'OpenAI · ChatGPT model',
  claude: 'Anthropic · Claude model',
  openrouter: 'OpenRouter · Free AI models'
}

// Provider icons
function ProviderIcon({ provider, size = 19 }) {
  switch (provider) {
    case 'gemini':
      return <Sparkles size={size} />
    case 'groq':
      return <Zap size={size} />
    case 'openai':
      return <Bot size={size} />
    case 'claude':
      return <Cpu size={size} />
    case 'openrouter':
      return <Layers3 size={size} />
    default:
      return <Bot size={size} />
  }
}

function App() {
  const [providers, setProviders] = useState({})
  const [selected, setSelected] = useState(['gemini', 'groq'])
  const [prompt, setPrompt] = useState('')
  const [results, setResults] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('workspace')
  const [copied, setCopied] = useState('')

  const readyCount = useMemo(
    () => Object.values(providers).filter(p => p.configured).length,
    [providers]
  )

  async function refresh() {
    try {
      const [p, h] = await Promise.all([
        getProviders(),
        getHistory()
      ])

      setProviders(p)
      setHistory(h)

      setSelected(current =>
        current.filter(key => p[key]?.configured).length
          ? current.filter(key => p[key]?.configured)
          : Object.keys(p).filter(key => p[key]?.configured)
      )

    } catch (e) {
      setError('Cannot connect to PromptUp backend. Start Spring Boot on port 8080.')
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  function toggleProvider(key) {
    if (!providers[key]?.configured) return

    setSelected(current =>
      current.includes(key)
        ? current.filter(item => item !== key)
        : [...current, key]
    )
  }

  async function runCompare(e) {
    e?.preventDefault()

    if (!prompt.trim()) {
      return setError('Write a prompt before comparing.')
    }

    if (!selected.length) {
      return setError('Configure and select at least one AI provider.')
    }

    setError('')
    setLoading(true)
    setResults([])
    setActiveTab('workspace')

    try {
      const data = await comparePrompts({
        prompt: prompt.trim(),
        providers: selected
      })

      setResults(data.results || [])

      const h = await getHistory()
      setHistory(h)

    } catch (e) {
      setError(e.message)

    } finally {
      setLoading(false)
    }
  }

  async function openHistory(id) {
    try {
      const item = await getHistoryItem(id)

      setPrompt(item.prompt)
      setResults(item.results || [])
      setActiveTab('workspace')
      setError('')

    } catch (e) {
      setError(e.message)
    }
  }

  async function removeHistory(id) {
    try {
      await deleteHistoryItem(id)

      setHistory(items =>
        items.filter(item => item.id !== id)
      )

    } catch (e) {
      setError(e.message)
    }
  }

  async function copyText(text, id) {
    try {
      await navigator.clipboard.writeText(text)

      setCopied(id)

      setTimeout(() => setCopied(''), 1400)

    } catch {
      setError('Clipboard access was blocked by your browser.')
    }
  }

  function newChat() {
    setPrompt('')
    setResults([])
    setError('')
    setActiveTab('workspace')
  }

  return (
    <div className="app-shell">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-mark">
            <Sparkles size={19} />
          </div>

          <span>
            prompt<span className="brand-accent">up</span>
          </span>

          <span className="beta">BETA</span>
        </div>

        <button className="new-chat" onClick={newChat}>
          <Plus size={17} />
          New comparison
        </button>

        <div className="side-label">WORKSPACE</div>

        <button
          className={`nav-item ${activeTab === 'workspace' ? 'active' : ''}`}
          onClick={() => setActiveTab('workspace')}
        >
          <Layers3 size={17} />
          AI Playground
        </button>

        <button
          className={`nav-item ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <History size={17} />
          History
          <span className="nav-count">{history.length}</span>
        </button>

        <div className="side-label recent-label">
          RECENT COMPARISONS
        </div>

        <div className="recent-list">
          {history.slice(0, 6).map(item => (
            <button
              className="recent-item"
              key={item.id}
              onClick={() => openHistory(item.id)}
              title={item.prompt}
            >
              <MessageSquareText size={14} />
              <span>{item.prompt}</span>
            </button>
          ))}

          {!history.length && (
            <p className="empty-recent">
              Your saved comparisons will appear here.
            </p>
          )}
        </div>

        <div className="sidebar-bottom">

          <div className="status-card">
            <div className="status-top">
              <span className="status-dot" />
              <span>System status</span>
              <span className="status-live">LIVE</span>
            </div>

            <p>
              {readyCount} AI provider{readyCount === 1 ? '' : 's'} configured
            </p>
          </div>

          <div className="profile">
            <div className="avatar">PU</div>

            <div>
              <strong>PromptUp Workspace</strong>
              <small>Personal workspace</small>
            </div>

            <Settings2 size={17} className="profile-settings" />
          </div>

        </div>
      </aside>

      {/* Main Content */}
      <main className="main">

        <header className="topbar">

          <div className="breadcrumbs">
            <span>Workspace</span>
            <span className="crumb-slash">/</span>

            <strong>
              {activeTab === 'history' ? 'History' : 'AI Playground'}
            </strong>
          </div>

          <div className="top-actions">
            <span className="secure-label">
              <span className="status-dot" />
              API connection
            </span>

            <button className="icon-button" title="Workspace menu">
              <Menu size={18} />
            </button>
          </div>

        </header>

        {/* History Page */}
        {activeTab === 'history' ? (

          <section className="history-page">

            <div className="eyebrow">
              <History size={14} />
              YOUR WORKSPACE
            </div>

            <h1>Comparison history</h1>

            <p className="page-subtitle">
              Pick up where you left off. Your latest comparisons
              are saved locally in your PromptUp database.
            </p>

            <div className="history-table">

              {history.map(item => (
                <div className="history-row" key={item.id}>

                  <div className="history-icon">
                    <MessageSquareText size={18} />
                  </div>

                  <button
                    className="history-prompt"
                    onClick={() => openHistory(item.id)}
                  >
                    {item.prompt}
                  </button>

                  <span className="history-date">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>

                  <button
                    className="icon-button danger-hover"
                    onClick={() => removeHistory(item.id)}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>
              ))}

              {!history.length && (
                <div className="empty-state">
                  <History size={30} />

                  <h3>No comparisons yet</h3>

                  <p>Run your first prompt to build your history.</p>

                  <button className="primary-button" onClick={newChat}>
                    Start comparing
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              )}

            </div>
          </section>

        ) : (

          <section className="workspace">

            {/* Hero */}
            <div className="hero">

              <div className="eyebrow">
                <span className="eyebrow-line" />
                MULTI-MODEL AI WORKSPACE
                <span className="eyebrow-pill">
                  ✦ BUILT FOR THINKERS
                </span>
              </div>

              <h1>
                One prompt.<br />
                <span>Multiple perspectives.</span>
              </h1>

              <p className="hero-copy">
                Compare leading AI models side by side. Find better answers,
                faster decisions, and the right perspective for every idea.
              </p>

            </div>

            {/* Prompt Composer */}
            <div className="composer-card">

              <div className="composer-heading">

                <div>
                  <span className="section-kicker">
                    01 / YOUR PROMPT
                  </span>

                  <h2>What do you want to explore?</h2>
                </div>

                <span className="prompt-hint">
                  <Zap size={13} />
                  One prompt, many answers
                </span>

              </div>

              <form onSubmit={runCompare}>

                <textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  maxLength={5000}
                  placeholder="Ask a question, explore an idea, write code, or solve a problem..."
                />

                <div className="composer-footer">

                  <span>
                    {prompt.length.toLocaleString()} / 5,000 characters
                  </span>

                  <button
                    className="run-button"
                    type="submit"
                    disabled={loading}
                  >
                    <span>
                      {loading ? 'Comparing models' : 'Run comparison'}
                    </span>

                    {loading
                      ? <LoaderCircle size={16} className="spin" />
                      : <Send size={15} />
                    }
                  </button>

                </div>
              </form>

            </div>

            {/* Model Selection */}
            <div className="model-section">

              <div className="section-title">

                <div>
                  <span className="section-kicker">
                    02 / MODEL SELECTION
                  </span>

                  <h2>
                    Choose your AI models
                    <span className="selected-count">
                      {selected.length} selected
                    </span>
                  </h2>
                </div>

                <span className="parallel-note">
                  <Activity size={14} />
                  Run in parallel
                </span>

              </div>

              <div className="model-grid">

                {Object.entries(providers).map(([key, provider]) => {

                  const active = selected.includes(key)

                  return (
                    <button
                      key={key}
                      className={`model-card ${active ? 'model-selected' : ''} ${!provider.configured ? 'model-disabled' : ''}`}
                      onClick={() => toggleProvider(key)}
                      disabled={!provider.configured}
                    >

                      <div className={`model-logo ${key}`}>
                        <ProviderIcon provider={key} size={19} />
                      </div>

                      <div className="model-info">
                        <strong>
                          {labels[key] || provider.name}
                        </strong>

                        <small>
                          {descriptions[key] || provider.model}
                        </small>
                      </div>

                      <div className={`check-circle ${active ? 'checked' : ''}`}>
                        {active && <Check size={13} />}
                      </div>

                      {!provider.configured && (
                        <span className="not-configured">
                          API KEY NEEDED
                        </span>
                      )}

                    </button>
                  )
                })}

                {!Object.keys(providers).length && (
                  <div className="model-loading">
                    Loading provider configuration…
                  </div>
                )}

              </div>

              <p className="provider-footnote">
                Only configured providers can be selected.
                Add provider keys in the backend environment file.
              </p>

            </div>

            {/* Error Message */}
            {error && (
              <div className="error-banner">
                {error}
              </div>
            )}

            {/* Results */}
            {(loading || results.length > 0) && (

              <div className="results-section">

                <div className="section-title results-title">

                  <div>
                    <span className="section-kicker">
                      03 / THE RESULTS
                    </span>

                    <h2>Model responses</h2>
                  </div>

                  {!loading && (
                    <span className="parallel-note">
                      <Check size={14} />
                      Comparison complete
                    </span>
                  )}

                </div>

                {loading && (
                  <div className="loading-panel">

                    <LoaderCircle className="spin" size={24} />

                    <div>
                      <strong>Thinking across models…</strong>

                      <span>
                        Responses will appear as the comparison completes.
                      </span>
                    </div>

                  </div>
                )}

                <div className="results-grid">

                  {results.map((result, index) => (

                    <article
                      className="result-card"
                      key={`${result.provider}-${index}`}
                    >

                      <div className="result-head">

                        <div className={`model-logo small ${result.provider}`}>
                          <ProviderIcon provider={result.provider} size={16} />
                        </div>

                        <div className="result-name">

                          <strong>
                            {labels[result.provider] || result.provider}
                          </strong>

                          <small>
                            {result.status === 'success'
                              ? 'Response received'
                              : 'Request failed'}
                          </small>

                        </div>

                        <span className={`result-status ${result.status}`}>
                          {result.status === 'success' ? 'SUCCESS' : 'ERROR'}
                        </span>

                      </div>

                      {/* Markdown Response */}
                      <div className="result-body">
                        {result.status === 'success' ? (
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {result.answer || ''}
                          </ReactMarkdown>
                        ) : (
                          <p className="result-error">
                            {result.error || 'No response was returned.'}
                          </p>
                        )}
                      </div>

                      <div className="result-foot">

                        <span>
                          <Clock3 size={13} />
                          {(result.durationMs / 1000).toFixed(2)}s
                        </span>

                        {result.status === 'success' && (
                          <button
                            onClick={() => copyText(result.answer, result.provider)}
                          >
                            {copied === result.provider
                              ? <Check size={14} />
                              : <Copy size={14} />
                            }

                            {copied === result.provider ? 'Copied' : 'Copy'}
                          </button>
                        )}

                      </div>

                    </article>
                  ))}

                </div>

              </div>
            )}

            {/* Empty State */}
            {!results.length && !loading && (

              <div className="tip-row">

                <div className="tip-icon">
                  <Cpu size={17} />
                </div>

                <div>
                  <strong>Built for side-by-side thinking</strong>

                  <span>
                    Choose your models, enter a prompt, and compare
                    their answers in one clean workspace.
                  </span>
                </div>

                <span className="tip-tag">PROMPTUP</span>

              </div>
            )}

            {/* Footer */}
            <footer className="footer">

              <span>© 2026 PromptUp</span>

              <span>
                Independent AI responses. Your choice, your insight.
              </span>

              <span>
                <span className="status-dot" />
                All systems operational*
              </span>

            </footer>

          </section>
        )}

      </main>
    </div>
  )
}

export default App