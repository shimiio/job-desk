import { Route, Router } from '@solidjs/router'
import { render } from 'solid-js/web'
import { Layout } from './components/Layout'
import { load } from './lib/store'
import { ApplicationsPage } from './pages/ApplicationsPage'
import { BoardPage } from './pages/BoardPage'
import { DetailPage } from './pages/DetailPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { SettingsPage } from './pages/SettingsPage'
import './styles.css'

void load()

render(
  () => (
    <Router root={Layout}>
      <Route path="/" component={ApplicationsPage} />
      <Route path="/board" component={BoardPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route path="/applications/:id" component={DetailPage} />
      <Route path="*" component={NotFoundPage} />
    </Router>
  ),
  document.getElementById('root')!,
)
