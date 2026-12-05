import { mount } from './mount.tsx';
import './styles/index.ts';

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element');

mount(container, window.location.pathname);
