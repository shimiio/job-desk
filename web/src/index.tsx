import { Route, Router } from '@solidjs/router'
import { render } from 'solid-js/web'
import { Layout } from './components/Layout'
import { load } from './lib/store'
import { BoardPage } from './pages/BoardPage'
import { DetailPage } from './pages/DetailPage'
import { JobsPage } from './pages/JobsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PortalsPage } from './pages/PortalsPage'
import { SettingsPage } from './pages/SettingsPage'
import { StatsPage } from './pages/StatsPage'
import './styles.css'

void load()

render(
  () => (
    <Router root={Layout}>
      <Route path="/" component={JobsPage} />
      <Route path="/stats" component={StatsPage} />
      <Route path="/portals" component={PortalsPage} />
      <Route path="/board" component={BoardPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route path="/applications/:id" component={DetailPage} />
      <Route path="*" component={NotFoundPage} />
    </Router>
  ),
  document.getElementById('root')!,
)
