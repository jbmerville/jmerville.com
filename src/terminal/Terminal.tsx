import React, { useEffect, useRef, useState } from 'react';

import { Link, useLocation, useNavigate } from 'react-router-dom';

import Art from './Art';
import { SITE } from './content';
import './terminal.css';
import { About, Connect, Help, HELP, Home, Memoir, NotFound, Projects, Prompt, Work } from './views';

const VIEWS: { path: string; cmd: string; View: () => React.JSX.Element }[] = [
  { path: '/', cmd: 'whoami', View: Home },
  { path: '/work', cmd: 'work', View: Work },
  { path: '/memoir', cmd: 'memoir', View: Memoir },
  { path: '/projects', cmd: 'projects', View: Projects },
  { path: '/art', cmd: 'art', View: Art },
  { path: '/about', cmd: 'about', View: About },
  { path: '/connect', cmd: 'connect', View: Connect },
  { path: '/help', cmd: 'help', View: Help },
];

const COMMANDS = HELP.map((h) => h.cmd);

interface Entry {
  input: string;
  output: string;
  error?: boolean;
}

const Terminal = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const viewRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState('');
  const [log, setLog] = useState<Entry[]>([]);
  const [past, setPast] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);

  const path = location.pathname.replace(/\/+$/, '') || '/';
  const current = VIEWS.find((v) => v.path === path);
  const dir = current && current.path !== '/' ? `~${current.path}` : '~';

  useEffect(() => {
    document.title = current && current.path !== '/' ? `${current.cmd} · ${SITE.name}` : `${SITE.name}, software engineer`;
    setLog([]);
    viewRef.current?.scrollTo(0, 0);
  }, [location.pathname, current]);

  useEffect(() => {
    if (log.length) viewRef.current?.scrollTo({ top: viewRef.current.scrollHeight, behavior: 'smooth' });
  }, [log]);

  const run = (raw: string) => {
    const line = raw.trim();
    if (!line) return;
    setPast((p) => [line, ...p]);
    setCursor(-1);

    const [first, ...rest] = line.split(/\s+/);
    const isNav = ['cd', 'open', './open', 'cat'].includes(first);
    const target = (isNav ? rest[0] || '~' : first).replace(/^~?\/?/, '').replace(/\.(md|txt)$/, '').toLowerCase();

    const say = (output: string, error = false) => setLog((l) => [...l, { input: line, output, error }]);

    if (first === 'clear') return setLog([]);
    if (first === 'resume') {
      window.open(SITE.resume, '_blank', 'noopener');
      return say('opening resume.pdf…');
    }
    if (first === 'ls') return say(VIEWS.filter((v) => v.path !== '/').map((v) => v.cmd + '/').join('  '));
    if (first === 'pwd') return say(`/home/${SITE.handle}${dir.slice(1)}`);
    if (first === 'echo') return say(rest.join(' '));
    if (/^sudo hire jean$/i.test(line)) return say("Permission granted. Type 'connect' to get started.");
    if (first === 'sudo') return say(`${SITE.handle} is not in the sudoers file. This incident will be reported.`, true);

    const dest = ['', 'whoami', 'home', '..'].includes(target) ? VIEWS[0] : VIEWS.find((v) => v.cmd === target);
    if (dest) {
      if (dest.path === path) return say('already here.');
      return navigate(dest.path);
    }
    say(isNav ? `${first}: no such file or directory: ${rest[0]}` : `zsh: command not found: ${first}. Try 'help'.`, true);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.max(-1, Math.min(past.length - 1, cursor + (e.key === 'ArrowUp' ? 1 : -1)));
      setCursor(next);
      setInput(next === -1 ? '' : past[next]);
    } else if (e.key === 'Tab' && input) {
      const match = COMMANDS.filter((c) => c.startsWith(input.trim()));
      if (match.length === 1) {
        e.preventDefault();
        setInput(match[0]);
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLog([]);
    }
  };

  const View = current?.View;

  return (
    <>
      <a className="skip-link" href="#view">
        skip to content
      </a>
      <header className="site-header">
        <Link className="site-name" to="/">
          {SITE.domain}
        </Link>
        <a className="site-meta" href={SITE.resume} target="_blank" rel="noopener noreferrer">
          resume.pdf
        </a>
      </header>
      <main className="window">
        <div className="titlebar">
          <div className="lights" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p>
            {SITE.handle}@{SITE.host}: {dir} — zsh
          </p>
          <span />
        </div>
        <nav className="command-nav" aria-label="Sections">
          {VIEWS.map((v) => (
            <Link key={v.path} to={v.path} aria-current={v === current ? 'page' : undefined}>
              {v.cmd}
            </Link>
          ))}
        </nav>
        <div
          className="screen"
          ref={viewRef}
          onClick={(e) => {
            const t = e.target as HTMLElement;
            if (!t.closest('a, button, input') && !window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
          }}
        >
          <div id="view" className="view" key={path}>
            {View ? <View /> : <NotFound path={path.slice(1)} />}
          </div>
          <div className="log" aria-live="polite">
            {log.map((entry, i) => (
              <div key={i}>
                <Prompt command={entry.input} />
                <p className={entry.error ? 'error' : 'muted'}>{entry.output}</p>
              </div>
            ))}
          </div>
        </div>
        <form
            className="input-line"
            onSubmit={(e) => {
              e.preventDefault();
              run(input);
              setInput('');
            }}
          >
            <label htmlFor="cmd">
              <strong>
                {SITE.handle}@{SITE.host}
              </strong>{' '}
              {dir} %
            </label>
            <input
              ref={inputRef}
              id="cmd"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="type 'help'"
              aria-label="Command"
            />
          </form>
      </main>
    </>
  );
};

export default Terminal;
