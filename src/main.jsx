import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutDashboard, FilePlus2, FileText, CircleHelp, Settings2, FileCheck2,
  ArrowUpRight, ArrowRight, CheckCircle2, AlertCircle, CircleHelp as HelpIcon,
  Copy, LoaderCircle, Sparkles, ShieldCheck, Clock3, Menu, X, ChevronRight,
  MessageCircle, Send
} from 'lucide-react'
import './styles.css'

const sample = 'Build a modern website for our new consulting business. We need a contact form and a page that explains our services. Please get it done ASAP. We will provide the logo, but use your judgement for the rest.'
 
async function getAssistantReply(response, fallback) {
  let data = null
  try { data = await response.json() } catch { /* The server may return a non-JSON error page. */ }
  if (!response.ok) throw new Error(data?.error || fallback)
  if (typeof data?.reply !== 'string' || !data.reply.trim()) throw new Error(fallback)
  return data.reply.trim()
}



function MolyBot({ active = false }) {
  return <span className={'moly-bot ' + (active ? 'moly-active' : '')} aria-label="MOLY animated assistant" role="img">
    <span className="moly-antenna"><i/></span>
    <span className="moly-head">
      <span className="moly-ear left"/>
      <span className="moly-ear right"/>
      <span className="moly-face">
        <i className="moly-eye"/>
        <i className="moly-eye"/>
      </span>
      <span className="moly-mouth"/>
    </span>
    <span className="moly-body"><i/></span>
  </span>
}

function AssistantPanel({ request, analysis, page }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const sendMessage = async (text) => {
    const message = (text || input).trim()
    if (!message || busy) return
    const next = [...messages, { role: 'user', content: message }]
    setMessages(next); setInput(''); setBusy(true); setError('')
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request, analysis, page, messages: messages.slice(-10), message })
      })
      const reply = await getAssistantReply(response, 'The assistant could not respond. Please try again.')
      setMessages([...next, { role: 'assistant', content: reply }])
    } catch (e) { setError(e.message || 'Please try again.') }
    finally { setBusy(false) }
  }

  return <section className="panel assistant-panel">
    <div className="assistant-head"><div className="assistant-avatar"><MolyBot active={busy}/></div><div><span className="step-label">MOLY · YOUR PROJECT ASSISTANT</span><h2>Ask your project assistant</h2><p>Understand the request, explore findings, and decide what to ask next.</p></div><span className="assistant-live">AI assistant</span></div>
    <div className="assistant-suggestions">
      <button onClick={() => sendMessage('Explain this in simple words.')}>Explain simply</button>
      <button onClick={() => sendMessage('What are the most important things I should clarify with the client?')}>What should I clarify?</button>
      {analysis && <button onClick={() => sendMessage('Walk me through the analysis and explain the most important findings.')}>Explain my results</button>}
    </div>
    {messages.length > 0 && <div className="assistant-thread" aria-live="polite">{messages.map((m,i)=><div className={'assistant-message ' + m.role} key={i}><span>{m.role === 'assistant' ? 'MOLY' : 'You'}</span><p>{m.content}</p></div>)}{busy && <div className="assistant-typing"><LoaderCircle className="spin" size={14}/> Thinking...</div>}</div>}
    {error && <div className="error-notice">{error}</div>}
    <form className="assistant-compose" onSubmit={e => {e.preventDefault();sendMessage()}}>
      <input value={input} onChange={e => setInput(e.target.value)} maxLength={2000} placeholder={request.trim() ? 'Ask anything about this request or result...' : 'Add a client request first to start chatting'} disabled={!request.trim() || busy}/>
      <button className="primary-btn" type="submit" disabled={!request.trim() || !input.trim() || busy} aria-label="Send message">{busy ? <LoaderCircle className="spin" size={16}/> : <Send size={16}/>}</button>
    </form>
    <div className="assistant-foot">Responses are based on the request and current analysis. Verify important details with your client.</div>
  </section>
}


function MolyCompanion({ request, analysis, page, onStart }) {
  const [open, setOpen] = useState(false)
  const [intro, setIntro] = useState(true)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const send = async (value) => {
    const message = (value || input).trim()
    if (!message || busy || !request.trim()) return
    const next = [...messages, { role: 'user', content: message }]
    setMessages(next); setInput(''); setBusy(true); setError('')
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request, analysis, page, messages: messages.slice(-10), message })
      })
      const reply = await getAssistantReply(response, 'MOLY could not respond just now. Please try again.')
      setMessages([...next, { role: 'assistant', content: reply }])
    } catch (e) { setError(e.message || 'Please try again.') }
    finally { setBusy(false) }
  }

  return <div className="moly-companion">
    {intro && !open && <div className="moly-intro"><button className="moly-intro-close" onClick={() => setIntro(false)} aria-label="Dismiss introduction">×</button><b>Hi! I'm MOLY 👋</b><p>Your friendly project companion. I'll help you understand client requests, spot unclear details, and prepare better questions.</p><button className="moly-intro-action" onClick={() => {setOpen(true);setIntro(false)}}>Meet MOLY <span>→</span></button></div>}
    {open && <section className="moly-popover" aria-label="Chat with MOLY">
      <header className="moly-popover-head"><div className="moly-popover-avatar"><MolyBot active={busy}/></div><div><b>MOLY</b><span>Your project companion · Here to help</span></div><button onClick={() => setOpen(false)} aria-label="Close MOLY chat">×</button></header>
      <div className="moly-chat-body">
        {messages.length === 0 && <div className="moly-welcome"><b>Hey there! I'm MOLY.</b><p>{request.trim() ? ({ dashboard: 'Your workspace is ready. I can help you understand your latest project review.', new: 'I’m here while you prepare the client request. I can help spot missing details before you analyse it.', brief: 'I’ve reviewed the current brief with you. Let’s understand the findings and prepare for the client conversation.', guide: 'I can walk you through the BriefReady process and explain how to get a reliable project brief.' }[page] || 'I’ve got your current request in context. Ask me what it means, what is unclear, or what to do next.') : 'Let’s turn a client message into a clear plan. Start a review and I’ll guide you through it.'}</p>{request.trim() && <div className="moly-quick-prompts">{(page === 'brief' ? ['Which issue should I clarify first?', 'Explain the confirmed requirements.', 'Help me prepare for the client.'] : page === 'new' ? ['What makes a client request unclear?', 'What should I include in a good brief?'] : page === 'guide' ? ['How does BriefReady avoid assumptions?', 'What happens after analysis?'] : ['How do I start a project review?', 'What does BriefReady help me clarify?']).map(prompt => <button key={prompt} onClick={() => send(prompt)}>{prompt}</button>)}</div>}{!request.trim() && <button onClick={onStart}>Start a project review <span>→</span></button>}</div>}
        {messages.map((m,i)=><div className={'assistant-message ' + m.role} key={i}><span>{m.role === 'assistant' ? 'MOLY' : 'You'}</span><p>{m.content}</p></div>)}
        {busy && <div className="assistant-typing"><LoaderCircle className="spin" size={14}/> MOLY is thinking...</div>}
        {error && <div className="error-notice">{error}</div>}
      </div>
      {request.trim() ? <form className="moly-compose" onSubmit={e => {e.preventDefault();send()}}><input value={input} onChange={e => setInput(e.target.value)} maxLength={2000} placeholder="Ask MOLY anything..." disabled={busy}/><button type="submit" disabled={!input.trim() || busy} aria-label="Send to MOLY">{busy ? <LoaderCircle className="spin" size={16}/> : <Send size={16}/>}</button></form> : <div className="moly-locked-note">Add a client request in New Review to chat with MOLY.</div>}
      <div className="moly-popover-foot">MOLY uses your request as evidence. You stay in control.</div>
    </section>}
    <button className={'moly-fab ' + (open ? 'is-open' : '')} onClick={() => {setOpen(!open);setIntro(false)}} aria-label={open ? 'Close MOLY assistant' : 'Open MOLY assistant'}><MolyBot active={busy}/><span className="moly-fab-spark">✦</span></button>
  </div>
}

function ClientProgressChart({ analysis }) {
  const confirmed = Array.isArray(analysis?.confirmed) ? analysis.confirmed.length : 0
  const unclear = Array.isArray(analysis?.unclear) ? analysis.unclear.length : 0
  const missing = Array.isArray(analysis?.missing) ? analysis.missing.length : 0
  const total = confirmed + unclear + missing
  const segments = [
    { label: 'Confirmed requirements', count: confirmed, tone: 'confirmed' },
    { label: 'Unclear requirements', count: unclear, tone: 'unclear' },
    { label: 'Missing decisions', count: missing, tone: 'missing' }
  ]
  return <section className="panel client-progress">
    <div className="progress-heading">
      <div><span className="eyebrow">PROJECT SNAPSHOT</span><h2>Client work progress</h2><p>Track how much of the request is clear and what still needs a client decision.</p></div>
      <span className={'progress-status ' + (analysis ? 'is-active' : '')}>{analysis ? 'Review analysed' : 'Awaiting first review'}</span>
    </div>
    {!analysis ? <div className="progress-empty"><div className="progress-empty-icon"><Clock3 size={19}/></div><div><b>No project data yet</b><span>Analyse a client request to see its progress breakdown here.</span></div></div> : <>
      <div className="progress-total"><div><strong>{total}</strong><span>review findings</span></div><span className="progress-note">Based on the latest analysis</span></div>
      <div className="progress-track" role="img" aria-label={segments.map(s => s.label + ': ' + s.count).join(', ')}>
        {segments.map(segment => <div key={segment.tone} className={'progress-segment ' + segment.tone} style={{width: total ? (segment.count / total * 100) + '%' : '0%'}} />)}
      </div>
      <div className="progress-legend">
        {segments.map(segment => <div className="progress-legend-item" key={segment.tone}><span className={'progress-dot ' + segment.tone}/><span>{segment.label}</span><b>{segment.count}</b></div>)}
      </div>
      <div className="progress-next"><ShieldCheck size={16}/><span>{unclear + missing > 0 ? (unclear + missing) + ' item(s) still need clarification. Confirm them with the client before treating the scope as final.' : 'No unclear or missing items were flagged in this analysis. Human review is still recommended.'}</span></div>
    </>}
  </section>
}

function App() {
  const [page, setPage] = useState('dashboard')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [request, setRequest] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [clientMessage, setClientMessage] = useState('')

  const navigate = (next) => { setPage(next); setMobileMenu(false); setNotice('') }

  const review = async () => {
    if (!request.trim()) { setNotice('Paste a client request first.'); return }
    setLoading(true); setNotice('')
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request: request.trim() })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to analyse this request.')
      setAnalysis(data.analysis)
      setClientMessage('')
      setPage('brief')
    } catch (error) {
      setNotice(error.message || 'Something went wrong. Please try again.')
    } finally { setLoading(false) }
  }

  const copyBrief = async () => {
    if (!analysis) return
    const b = analysis.brief
    const output = [
      '# ' + analysis.project_title, '', '## Objective', b.objective, '',
      '## Confirmed scope', ...(b.confirmed_scope.length ? b.confirmed_scope.map(x => '- ' + x) : ['- To be confirmed']), '',
      '## Deliverables', ...(b.deliverables.length ? b.deliverables.map(x => '- ' + x) : ['- To be confirmed']), '',
      '## Timeline', b.timeline, '', '## Constraints',
      ...(b.constraints.length ? b.constraints.map(x => '- ' + x) : ['- To be confirmed']), '',
      '## Definition of done', b.definition_of_done
    ].join('\n')
    try { await navigator.clipboard.writeText(output); setNotice('Project brief copied.') }
    catch { setNotice('Could not copy automatically. Select and copy the brief text instead.') }
  }

  const draftClientMessage = () => {
    if (!analysis?.questions?.length) return
    const questions = analysis.questions
      .map(item => typeof item?.question === 'string' ? item.question.trim() : '')
      .filter(Boolean)
    if (!questions.length) return
    setClientMessage([
      'Hi,',
      '',
      'Thanks for sharing the project details. I’d like to clarify a few points before confirming the scope:',
      '',
      ...questions.map((question, index) => (index + 1) + '. ' + question),
      '',
      'Once these points are clear, I can align the brief with your expectations.',
      '',
      'Thanks!'
    ].join('\n'))
    setNotice('')
  }

  const copyClientMessage = async () => {
    if (!clientMessage.trim()) return
    try {
      await navigator.clipboard.writeText(clientMessage)
      setNotice('Client message copied.')
    } catch {
      setNotice('Could not copy automatically. Select and copy the message instead.')
    }
  }

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'new', label: 'New review', icon: FilePlus2 },
    { id: 'brief', label: 'Project brief', icon: FileText, disabled: !analysis },
    { id: 'guide', label: 'How it works', icon: CircleHelp }
  ]

  return <div className="shell">
    <aside className={'sidebar ' + (mobileMenu ? 'sidebar-open' : '')}>
      <div className="brand-row"><a className="brand" onClick={() => navigate('dashboard')}><span className="brand-mark"><FileCheck2 size={19}/></span><span>brief<span className="brand-accent">ready</span></span></a><button className="mobile-close" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">
        {navItems.map(item => <button key={item.id} className={'nav-item ' + (page === item.id ? 'active' : '')} disabled={item.disabled} onClick={() => navigate(item.id)}><item.icon size={18}/><span>{item.label}</span>{item.id === 'brief' && analysis && <span className="nav-dot"/>}</button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="trust-card"><ShieldCheck size={17}/><div><b>Human-reviewed by design</b><span>AI assists. You decide.</span></div></div>
        <div className="profile"><div className="avatar">B</div><div><b>BriefReady</b><span>Project workspace</span></div><Settings2 size={16}/></div>
      </div>
    </aside>

    <div className="main-column">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={20}/></button>
        <div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{navItems.find(x => x.id === page)?.label || 'Overview'}</strong></div>
        <div className="top-actions"><span className="status-dot"/> <span>Clarity workspace</span><button className="top-new" onClick={() => navigate('new')}><FilePlus2 size={15}/> New review</button></div>
      </header>

      <main className="page-content">
        {page === 'dashboard' && <section className="page dashboard-page">
          <div className="welcome-row"><div><div className="eyebrow">YOUR PROJECT WORKSPACE</div><h1>Good work starts with <em>clarity.</em></h1><p>Turn client messages into clear, evidence-backed project briefs before you commit to the work.</p></div><div className="welcome-icon"><FileCheck2 size={34}/></div></div>
          <div className="dashboard-actions">
            <button className="primary-btn" onClick={() => navigate('new')}>Create a project brief <ArrowRight size={17}/></button>
            <button className="secondary-btn" onClick={() => navigate('guide')}>Explore how it works <ArrowUpRight size={16}/></button>
          </div>
          <div className="section-heading"><div><span className="eyebrow">AT A GLANCE</span><h2>Your workspace</h2></div></div>
          <div className="metric-grid">
            <article className="metric-card"><div className="metric-icon blue"><FileText size={18}/></div><span>Current project</span><b>{analysis ? '1' : '—'}</b><small>{analysis ? 'Latest review ready' : 'No reviews yet'}</small></article>
            <article className="metric-card"><div className="metric-icon green"><CheckCircle2 size={18}/></div><span>Confirmed items</span><b>{analysis ? analysis.confirmed.length : '—'}</b><small>Evidence-backed requirements</small></article>
            <article className="metric-card"><div className="metric-icon amber"><HelpIcon size={18}/></div><span>Open decisions</span><b>{analysis ? analysis.unclear.length + analysis.missing.length : '—'}</b><small>Details to clarify with client</small></article>
          </div>
          <ClientProgressChart analysis={analysis}/>
          <div className="section-heading recent-heading"><div><span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>Recent workspace</h2></div></div>
          {analysis ? <button className="recent-card" onClick={() => navigate('brief')}><div className="recent-file"><FileText size={20}/></div><div className="recent-info"><b>{analysis.project_title}</b><span>{analysis.summary}</span></div><span className="ready-pill">Brief ready</span><ChevronRight size={18}/></button> : <div className="empty-state"><div className="empty-icon"><Clock3 size={22}/></div><div><b>Your workspace is ready</b><p>Your reviewed projects will appear here. Start by adding a client request.</p></div><button onClick={() => navigate('new')}>Start your first review <ArrowRight size={15}/></button></div>}
          <div className="principle-strip"><ShieldCheck size={19}/><div><b>No assumptions. No invented scope.</b><span>BriefReady keeps confirmed details separate from unknowns and links findings to the client's original words.</span></div></div>
        </section>}

        {page === 'new' && <section className="page new-page">
          <div className="page-intro"><div className="eyebrow">PROJECT INTAKE</div><h1>Start with the <em>request.</em></h1><p>Paste the message your client sent. BriefReady will organise what is clear, what is vague, and what still needs a decision.</p></div>
          <div className="intake-layout">
            <section className="panel request-panel"><div className="panel-head"><div><span className="step-label">STEP 01</span><h2>Original client request</h2><p>Keep the client's exact wording intact.</p></div><span className="secure-label"><ShieldCheck size={14}/> Private workspace</span></div>
              <textarea value={request} onChange={e => {setRequest(e.target.value);setNotice('')}} maxLength={12000} placeholder="Paste a client message, email, or project description here..."/>
              <div className="textarea-footer"><span>{request.length.toLocaleString()} / 12,000 characters</span><button onClick={() => {setRequest(sample);setNotice('')}}>Use sample request <ArrowUpRight size={14}/></button></div>
              {notice && <div className="error-notice" role="alert">{notice}</div>}
              <div className="panel-actions"><span>You'll review the result before sharing it.</span><button className="primary-btn" onClick={review} disabled={loading || !request.trim()}>{loading ? <><LoaderCircle className="spin" size={17}/> Analysing...</> : <>Analyse request <Sparkles size={16}/></>}</button></div>
            </section>
            <aside className="panel guidance-panel"><div className="guidance-symbol"><Sparkles size={20}/></div><span className="step-label">WHAT YOU'LL GET</span><h3>A clearer starting point.</h3><p>AI helps organise the request without filling in details your client never provided.</p><ul><li><CheckCircle2/> Confirmed requirements with exact quotes</li><li><AlertCircle/> Vague or ambiguous wording</li><li><HelpIcon/> Missing decisions and questions</li><li><FileText/> An editable draft project brief</li></ul><div className="guidance-note">Your original request remains the source of truth.</div></aside>
          </div>
          <AssistantPanel request={request} analysis={analysis} page={page}/>
        </section>}

        {page === 'brief' && <section className="page brief-page">
          {!analysis ? <div className="empty-state"><div><b>No project brief yet</b><p>Submit a client request to create your first brief.</p></div><button onClick={() => navigate('new')}>Create review <ArrowRight size={15}/></button></div> : <>
            <div className="brief-page-head"><div><div className="eyebrow">PROJECT REVIEW / COMPLETE</div><h1>{analysis.project_title}</h1><p>{analysis.summary}</p></div><button className="secondary-btn" onClick={copyBrief}><Copy size={15}/> Copy brief</button></div>
            {notice && <div className="success-notice">{notice}</div>}
            <div className="result-metrics"><div><b>{analysis.confirmed.length}</b><span>Confirmed</span></div><div><b>{analysis.unclear.length}</b><span>Unclear</span></div><div><b>{analysis.missing.length}</b><span>Missing decisions</span></div><div><b>{analysis.questions.length}</b><span>Client questions</span></div></div>
            <div className="findings-grid">
              <article className="panel finding-card"><h2><CheckCircle2/> Confirmed requirements</h2>{analysis.confirmed.length ? analysis.confirmed.map((x,i)=><div className="finding" key={i}><b>{x.item}</b><blockquote>“{x.evidence}”</blockquote></div>) : <p className="muted">No explicit requirements were confirmed.</p>}</article>
              <article className="panel finding-card"><h2><AlertCircle/> Unclear wording</h2>{analysis.unclear.length ? analysis.unclear.map((x,i)=><div className="finding" key={i}><b>{x.item}</b><blockquote>“{x.evidence}”</blockquote><p>{x.why}</p></div>) : <p className="muted">No ambiguous wording identified.</p>}</article>
              <article className="panel finding-card"><h2><HelpIcon/> Missing decisions</h2>{analysis.missing.length ? analysis.missing.map((x,i)=><div className="finding" key={i}><b>{x.decision}</b><p>{x.reason}</p></div>) : <p className="muted">No additional decisions flagged.</p>}</article>
            </div>
            <article className="panel drafted-brief"><div className="draft-title"><div><span className="step-label">EDITABLE STARTING POINT</span><h2>Draft project brief</h2></div><span className="draft-tag">Confirmed details only</span></div>
              <h3>Objective</h3><p>{analysis.brief.objective}</p>
              <h3>Confirmed scope</h3><ul>{analysis.brief.confirmed_scope.length ? analysis.brief.confirmed_scope.map((x,i)=><li key={i}>{x}</li>) : <li>To be confirmed</li>}</ul>
              <h3>Deliverables</h3><ul>{analysis.brief.deliverables.length ? analysis.brief.deliverables.map((x,i)=><li key={i}>{x}</li>) : <li>To be confirmed</li>}</ul>
              <h3>Timeline</h3><p>{analysis.brief.timeline}</p>
              <h3>Constraints</h3><ul>{analysis.brief.constraints.length ? analysis.brief.constraints.map((x,i)=><li key={i}>{x}</li>) : <li>To be confirmed</li>}</ul>
              <h3>Definition of done</h3><p>{analysis.brief.definition_of_done}</p>
            </article>
            <article className="panel questions-panel"><div className="draft-title"><div><span className="step-label">NEXT CONVERSATION</span><h2>Questions for your client</h2></div>{analysis.questions.length > 0 && <button className="secondary-btn" onClick={draftClientMessage}>Draft client message <Sparkles size={14}/></button>}</div>
              {analysis.questions.length ? analysis.questions.map((x,i)=><div className="client-question" key={i}><span className={'priority ' + (['high','medium','low'].includes(String(x.priority).toLowerCase()) ? String(x.priority).toLowerCase() : 'low')}>{x.priority || 'Review'}</span><div><b>{x.question}</b><p>{x.why}</p></div></div>) : <p className="muted">No follow-up questions were generated. There is nothing to include in a clarification message yet.</p>}
              {clientMessage && <div className="client-message-draft"><div className="client-message-heading"><div><span className="step-label">EDIT BEFORE SHARING</span><h3>Client clarification message</h3></div><button className="text-action" onClick={copyClientMessage}><Copy size={14}/> Copy message</button></div><textarea className="client-message-editor" value={clientMessage} onChange={event => setClientMessage(event.target.value)} rows={Math.min(18, Math.max(8, clientMessage.split('\n').length))} aria-label="Editable client clarification message"/><p className="muted">This draft uses only the questions above. Review the wording and confirm it reflects your intent before sending.</p></div>}
            </article>
            <div className="disclaimer"><ShieldCheck size={16}/> AI-generated draft. Verify every item against the original request and confirm final scope with your client.</div>
            <AssistantPanel request={request} analysis={analysis} page={page}/>
            <button className="text-action" onClick={() => navigate('new')}>Start another review <ArrowRight size={15}/></button>
          </>}
        </section>}

        {page === 'guide' && <section className="page guide-page">
          <div className="page-intro"><div className="eyebrow">A BETTER WAY TO GET ALIGNED</div><h1>From vague request to <em>shared understanding.</em></h1><p>BriefReady helps you ask the right questions before a project turns into misunderstandings, rework, or scope confusion.</p></div>
          <div className="guide-steps">
            <article className="panel guide-step"><span>01</span><div><h2>Bring the original request</h2><p>Paste the client's message, email, or project description. The original wording is the evidence base for the review.</p></div><FileText size={24}/></article>
            <article className="panel guide-step"><span>02</span><div><h2>Separate facts from assumptions</h2><p>See explicit requirements, ambiguous phrases, and decisions that have not been specified.</p></div><ShieldCheck size={24}/></article>
            <article className="panel guide-step"><span>03</span><div><h2>Prepare a better conversation</h2><p>Get a draft brief and prioritised questions. Review the result and confirm the details with your client.</p></div><CircleHelp size={24}/></article>
          </div>
          <div className="guide-principles"><div className="guidance-symbol"><ShieldCheck size={20}/></div><div><h2>Clarity is useful. False certainty isn't.</h2><p>BriefReady does not invent budgets, deadlines, deliverables, or requirements. Unspecified details stay marked as “To be confirmed”. AI-generated results always need human review.</p></div></div>
          <button className="primary-btn" onClick={() => navigate('new')}>Create your first review <ArrowRight size={16}/></button>
        </section>}
      </main>
      <footer className="app-footer"><span>© 2026 BriefReady</span><span>Clear expectations. Better work.</span></footer>
    </div>
    {mobileMenu && <button className="mobile-overlay" onClick={() => setMobileMenu(false)} aria-label="Close navigation"/>}
    <MolyCompanion request={request} analysis={analysis} page={page} onStart={() => navigate("new")}/>
  </div>
}

createRoot(document.getElementById('root')).render(<App />)
