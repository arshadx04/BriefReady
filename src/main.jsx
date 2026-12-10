import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, CheckCircle2, FileCheck2, ShieldCheck, Sparkles, AlertCircle, CircleHelp, Copy, LoaderCircle } from 'lucide-react'
import './styles.css'

const sample = 'Build a modern website for our new consulting business. We need a contact form and a page that explains our services. Please get it done ASAP. We will provide the logo, but use your judgement for the rest.'

function App() {
  const [request, setRequest] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState(null)

  const review = async () => {
    if (!request.trim()) {
      setNotice('Paste a client request first.')
      return
    }
    setLoading(true)
    setNotice('')
    setAnalysis(null)
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request: request.trim() })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to analyse this request.')
      setAnalysis(data.analysis)
    } catch (error) {
      setNotice(error.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const copyBrief = async () => {
    if (!analysis) return
    const b = analysis.brief
    const text = [
      '# ' + analysis.project_title,
      '',
      '## Objective',
      b.objective,
      '',
      '## Confirmed scope',
      ...(b.confirmed_scope.length ? b.confirmed_scope.map(x => '- ' + x) : ['- To be confirmed']),
      '',
      '## Deliverables',
      ...(b.deliverables.length ? b.deliverables.map(x => '- ' + x) : ['- To be confirmed']),
      '',
      '## Timeline',
      b.timeline,
      '',
      '## Constraints',
      ...(b.constraints.length ? b.constraints.map(x => '- ' + x) : ['- To be confirmed']),
      '',
      '## Definition of done',
      b.definition_of_done
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setNotice('Project brief copied.')
    } catch {
      setNotice('Could not copy automatically. You can select and copy the brief text.')
    }
  }

  return <div className="app">
    <header><a className="brand" href="#"><span className="mark"><FileCheck2 size={19}/></span>brief<span>ready</span></a><nav><a href="#how">How it works</a><a href="#principles">Our principles</a></nav><a className="navbutton" href="#workspace">Try BriefReady ↗</a></header>
    <main>
      <section className="hero"><div className="copy"><div className="eyebrow">CLARITY BEFORE KICKOFF</div><h1>Great projects start with <em>clear briefs.</em></h1><p>Turn scattered client requests into structured, actionable project briefs. Know what’s confirmed, what’s unclear, and what to ask — before the work begins.</p><a className="button" href="#workspace">Create a project brief <ArrowRight size={17}/></a><small>Built for freelancers, teams & better client conversations</small></div>
      <aside className="preview"><div className="previewhead"><span>PROJECT REVIEW / 001</span><b>Evidence-led</b></div><h3>Website project</h3><p className="quote">“We need a contact form and a page that explains our services.”</p><div className="stats"><div><b>01</b><small>Confirmed</small></div><div><b>01</b><small>Unclear</small></div><div><b>01</b><small>Missing</small></div></div><div className="item"><i className="green"/> <span><b>Contact form</b><small>“We need a contact form”</small></span><label>Confirmed</label></div><div className="item"><i className="amber"/> <span><b>Modern design</b><small>“modern website”</small></span><label className="unclear">Unclear</label></div><div className="item"><i className="grey"/> <span><b>Launch deadline</b><small>No date specified</small></span><label className="missing">Missing</label></div><footer><ShieldCheck size={14}/> No assumptions presented as facts</footer></aside></section>
      <section id="workspace" className="workspace"><div className="eyebrow">YOUR NEXT PROJECT, MADE CLEAR</div><h2>Start with the request.<br/><em>Leave with a plan.</em></h2><p>Paste the message your client sent. Keep the original wording intact.</p><div className="editor"><div><h3>What did your client ask for?</h3><textarea value={request} onChange={e=>{setRequest(e.target.value);setAnalysis(null)}} maxLength={12000} placeholder="Paste a client message, email, or project description..."/><div className="meta"><span>{request.length.toLocaleString()} / 12,000</span><button onClick={()=>{setRequest(sample);setAnalysis(null);setNotice('')}}>Load example ↗</button></div><button className="button" onClick={review} disabled={loading}>{loading ? <><LoaderCircle size={17} className="spin"/> Analysing request...</> : <>Analyse my request <Sparkles size={17}/></>}</button>{notice && <p className="notice" role="status">{notice}</p>}</div><div className="side"><div className="sideicon"><FileCheck2/></div><h3>Clarity before commitment.</h3><p>BriefReady uses AI to organise the request while keeping unknowns visible.</p><ul><li>Confirmed requirements with source quotes</li><li>Unclear and missing details</li><li>Editable brief and client questions</li></ul><div className="privacy"><ShieldCheck/> Human-reviewed by design</div></div></div>
      {analysis && <section className="results" aria-live="polite">
        <div className="results-head"><div><div className="eyebrow">ANALYSIS COMPLETE</div><h2>{analysis.project_title}</h2><p>{analysis.summary}</p></div><button className="copy-button" onClick={copyBrief}><Copy size={15}/> Copy brief</button></div>
        <div className="result-grid">
          <article className="result-card"><h3><CheckCircle2/> Confirmed <span>{analysis.confirmed.length}</span></h3>{analysis.confirmed.length ? analysis.confirmed.map((x,i)=><div className="result-item" key={i}><b>{x.item}</b><blockquote>“{x.evidence}”</blockquote></div>) : <p className="empty">No explicit requirements were confirmed.</p>}</article>
          <article className="result-card"><h3><AlertCircle/> Unclear <span>{analysis.unclear.length}</span></h3>{analysis.unclear.length ? analysis.unclear.map((x,i)=><div className="result-item" key={i}><b>{x.item}</b><blockquote>“{x.evidence}”</blockquote><p>{x.why}</p></div>) : <p className="empty">No ambiguous wording identified.</p>}</article>
          <article className="result-card"><h3><CircleHelp/> Missing decisions <span>{analysis.missing.length}</span></h3>{analysis.missing.length ? analysis.missing.map((x,i)=><div className="result-item" key={i}><b>{x.decision}</b><p>{x.reason}</p></div>) : <p className="empty">No additional decisions flagged.</p>}</article>
        </div>
        <article className="result-card brief-card"><div className="brief-title"><h3><FileCheck2/> Draft project brief</h3><span>Based on confirmed details only</span></div><h4>Objective</h4><p>{analysis.brief.objective}</p><h4>Confirmed scope</h4><ul>{analysis.brief.confirmed_scope.length ? analysis.brief.confirmed_scope.map((x,i)=><li key={i}>{x}</li>) : <li>To be confirmed</li>}</ul><h4>Deliverables</h4><ul>{analysis.brief.deliverables.length ? analysis.brief.deliverables.map((x,i)=><li key={i}>{x}</li>) : <li>To be confirmed</li>}</ul><h4>Timeline</h4><p>{analysis.brief.timeline}</p><h4>Constraints</h4><ul>{analysis.brief.constraints.length ? analysis.brief.constraints.map((x,i)=><li key={i}>{x}</li>) : <li>To be confirmed</li>}</ul><h4>Definition of done</h4><p>{analysis.brief.definition_of_done}</p></article>
        <article className="result-card questions-card"><h3>Questions to ask your client</h3>{analysis.questions.length ? analysis.questions.map((x,i)=><div className="question" key={i}><span className={'priority '+x.priority.toLowerCase()}>{x.priority}</span><div><b>{x.question}</b><p>{x.why}</p></div></div>) : <p className="empty">No follow-up questions were generated.</p>}</article>
        <p className="disclaimer"><ShieldCheck size={15}/> AI-generated draft. Check every item against the original request and confirm the final scope with your client.</p>
      </section>}
      </section>
      <section id="how" className="how"><div className="eyebrow">A BETTER WAY TO GET ALIGNED</div><h2>From vague request to <em>shared understanding.</em></h2><div className="steps"><article><b>01</b><h3>Bring the request</h3><p>Paste the client’s original words. Context and exact phrasing stay attached.</p></article><article><b>02</b><h3>See what’s clear</h3><p>Separate explicit requirements from vague language and missing decisions.</p></article><article><b>03</b><h3>Agree on the plan</h3><p>Create an editable brief, checklist, and focused questions for your client.</p></article></div></section>
      <section id="principles" className="principles"><div className="eyebrow">BUILT ON TRUST, NOT GUESSES</div><h2>Clarity is useful.<br/><em>False certainty isn’t.</em></h2><p>Every confirmed or unclear point should connect to the words that prompted it. Anything not specified stays marked for confirmation. You make the final call.</p></section>
    </main><footer className="sitefoot"><a className="brand" href="#"><span className="mark"><FileCheck2 size={17}/></span>brief<span>ready</span></a><span>Clear expectations. Better work. · © 2026 BriefReady</span></footer>
  </div>
}
createRoot(document.getElementById('root')).render(<App />)
