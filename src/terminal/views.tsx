import React from 'react';

import { Link } from 'react-router-dom';

import Album from './Album';
import { ABOUT, CAREER, CAREER_INTRO, CONNECT, EDUCATION, INTRO, MEMOIR, NOW, PROJECTS, SITE } from './content';

export const Prompt = ({ command }: { command: string }) => (
  <p className="prompt">
    <strong>
      {SITE.handle}@{SITE.host}
    </strong>{' '}
    ~ % {command}
  </p>
);

const Open = ({ to }: { to: string[] }) => (
  <nav className="open-links" aria-label="Next">
    {to.map((v) => (
      <Link key={v} to={`/${v}`}>
        ./open {v}
      </Link>
    ))}
  </nav>
);

const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
    {children}
  </a>
);

const Career = ({ limit }: { limit?: number }) => (
  <ol className="career">
    {CAREER.slice(0, limit).map((job) => (
      <li key={job.company + job.dates} className="career-item">
        <p className="career-date">{job.dates}</p>
        <div>
          <h3>{job.url ? <Ext href={job.url}>{job.company}</Ext> : job.company}</h3>
          <p className="career-role">{job.role}</p>
        </div>
        <p className="career-desc">
          {job.description} <span className="muted">· {job.location}</span>
        </p>
      </li>
    ))}
  </ol>
);

export const Home = () => (
  <>
    <Prompt command="whoami" />
    <div className="hero">
      <div>
        <h1>
          {INTRO.headline}, {INTRO.role} <em>{INTRO.company}</em>.
        </h1>
        {INTRO.bio.map((p) => (
          <p key={p} className="copy">
            {p}
          </p>
        ))}
        <Open to={['work', 'memoir', 'projects', 'art', 'connect']} />
      </div>
      <Album />
    </div>
    <section className="block">
      <Prompt command="history --career | head -3" />
      <Career limit={3} />
    </section>
  </>
);

export const Work = () => (
  <>
    <Prompt command="history --career" />
    <h1>work</h1>
    <p className="intro muted">{CAREER_INTRO}</p>
    <div className="work-layout">
      <Career />
      <aside className="panel">
        <p className="panel-label">education</p>
        <h3>{EDUCATION.school}</h3>
        <p className="accent">{EDUCATION.degree}</p>
        <p className="muted">{EDUCATION.place}</p>
        <p className="muted">{EDUCATION.note}</p>
        <Ext href={SITE.resume}>./resume.pdf</Ext>
      </aside>
    </div>
    <Open to={['memoir', 'projects']} />
  </>
);

export const Memoir = () => (
  <>
    <Prompt command="cat memoir.md" />
    <h1>
      <em>Memoir</em>: {MEMOIR.tagline.toLowerCase()}
    </h1>
    {MEMOIR.paragraphs.map((p) => (
      <p key={p} className="copy">
        {p}
      </p>
    ))}
    <section className="block">
      <Prompt command="cat stack.txt" />
      <dl className="kv">
        {MEMOIR.stack.map(({ k, v }) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
    <nav className="open-links" aria-label="Memoir links">
      {MEMOIR.links.map((l) => (
        <Ext key={l.url} href={l.url}>
          {l.label} ↗
        </Ext>
      ))}
    </nav>
  </>
);

export const Projects = () => (
  <>
    <Prompt command="ls -l projects/" />
    <h1>projects</h1>
    <p className="intro muted">Things I built before Memoir, mostly for fun.</p>
    <ul className="listing">
      {PROJECTS.map((p) => (
        <li key={p.slug}>
          <h3>
            <span className="accent">drwxr-xr-x</span> {p.slug}/
          </h3>
          <p>{p.description}</p>
          <p className="links">
            {p.url && <Ext href={p.url}>[live]</Ext>}
            {p.repo && <Ext href={p.repo}>[source]</Ext>}
          </p>
        </li>
      ))}
    </ul>
    <Open to={['art', 'about']} />
  </>
);

export const About = () => (
  <>
    <Prompt command="about" />
    <h1>about</h1>
    {ABOUT.map((p) => (
      <p key={p} className="copy">
        {p}
      </p>
    ))}
    <section className="block">
      <Prompt command="cat now.txt" />
      <p className="muted">currently:</p>
      <ul className="bullets">
        {NOW.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </section>
    <Open to={['connect']} />
  </>
);

export const Connect = () => (
  <>
    <Prompt command="connect" />
    <h1>connect</h1>
    <p className="intro muted">Email is the fastest way to reach me. Write about a role, a freelance project, Memoir, or just to say hi.</p>
    <dl className="kv">
      {CONNECT.map((c) => (
        <div key={c.label}>
          <dt>{c.label}</dt>
          <dd>
            <Ext href={c.url}>{c.value}</Ext>
          </dd>
        </div>
      ))}
    </dl>
  </>
);

export const HELP = [
  { cmd: 'whoami', desc: 'who I am (home)' },
  { cmd: 'work', desc: "where I've worked and what I did there" },
  { cmd: 'memoir', desc: "the photo album app I'm building" },
  { cmd: 'projects', desc: 'side projects, mostly for fun' },
  { cmd: 'art', desc: 'my paintings' },
  { cmd: 'about', desc: "more about me, and what I'm up to now" },
  { cmd: 'connect', desc: 'email, github, linkedin' },
  { cmd: 'resume', desc: 'open my resume (pdf)' },
  { cmd: 'clear', desc: 'clear the output' },
];

export const Help = () => (
  <>
    <Prompt command="help" />
    <h1>help</h1>
    <p className="intro muted">Click a command, or type it in the prompt below. Tab completes, ↑ recalls.</p>
    <dl className="kv">
      {HELP.map(({ cmd, desc }) => (
        <div key={cmd}>
          <dt>{cmd === 'resume' ? <Ext href={SITE.resume}>{cmd}</Ext> : cmd === 'clear' ? cmd : <Link to={cmd === 'whoami' ? '/' : `/${cmd}`}>{cmd}</Link>}</dt>
          <dd>{desc}</dd>
        </div>
      ))}
    </dl>
  </>
);

export const NotFound = ({ path }: { path: string }) => (
  <>
    <Prompt command={`cd ${path}`} />
    <p className="error">cd: no such file or directory: {path}</p>
    <p className="copy">
      Try <Link to="/help">help</Link>, or go back <Link to="/">home</Link>.
    </p>
  </>
);
