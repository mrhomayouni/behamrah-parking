import React from 'react';
import '@fontsource-variable/estedad';
import 'leaflet/dist/leaflet.css';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './landing.css';
import './mobile.css';
import './refinements.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>,
);
