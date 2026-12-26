import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import './platform';
import './style.css';
import './modular.css';
import './visual.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
