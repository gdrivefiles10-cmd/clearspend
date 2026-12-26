import { Platform } from 'react-native';
import { registerRootComponent } from 'expo';

import App from './App';

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.title = 'ClearSpend — Budgets & Expenses';
  const styleId = 'clearspend-web-polish';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      html, body, #root {
        height: 100%;
        margin: 0;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }
      input:focus, textarea:focus, [role="button"]:focus, [role="tab"]:focus {
        outline: none;
      }
      [role="button"]:focus-visible, [role="tab"]:focus-visible {
        outline: 2px solid rgba(15, 118, 110, 0.45);
        outline-offset: 2px;
        border-radius: 10px;
      }
    `;
    document.head.appendChild(style);
  }
}

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
