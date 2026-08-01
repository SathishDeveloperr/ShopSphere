import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { SnackbarProvider } from 'notistack'
import CssBaseline from '@mui/material/CssBaseline'

import App from './App'
import { store } from './app/store'
import { ColorModeProvider } from './theme/ColorModeProvider'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <ColorModeProvider>
        <CssBaseline />
        <SnackbarProvider
          maxSnack={3}
          autoHideDuration={3200}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </SnackbarProvider>
      </ColorModeProvider>
    </Provider>
  </React.StrictMode>,
)
