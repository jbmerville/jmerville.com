import React from 'react';
import ReactDOM from 'react-dom';

import ReactGA from 'react-ga';
import { BrowserRouter } from 'react-router-dom';

import Terminal from './terminal/Terminal';

ReactGA.initialize('UA-175122635-1');

export const App = () => (
  <BrowserRouter>
    <Terminal />
  </BrowserRouter>
);

ReactDOM.render(<App />, document.getElementById('root'));
