import { useEffect } from 'react'
import { Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { TabBar } from './components/Ui.tsx'
import { BasicPage, ChaptersPage, CollectionPage, SearchPage, VideoPage } from './pages/BrowsePages.tsx'
import { ExamIntroPage, HistoryPage, ResultPage } from './pages/ExamPages.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { AboutPage, ProfilePage, RulesPage, SettingsPage } from './pages/MePages.tsx'
import { PlayPage } from './pages/PlayPage.tsx'
import { useStore } from './state/store.tsx'

function ScrollReset() {
  const location = useLocation()
  useEffect(() => {
    document.querySelector('.page')?.scrollTo(0, 0)
  }, [location.pathname])
  return null
}

function TabLayout() {
  return (
    <div className="tab-shell">
      <Outlet />
      <TabBar />
    </div>
  )
}

export default function App() {
  const store = useStore()
  if (!store.ready) {
    return <div className="splash">正在打开离线题库</div>
  }
  return (
    <>
      <ScrollReset />
      <Routes>
        <Route element={<TabLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/videos" element={<VideoPage />} />
          <Route path="/me" element={<ProfilePage />} />
        </Route>
        <Route path="/basic" element={<BasicPage />} />
        <Route path="/chapters" element={<ChaptersPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/wrong" element={<CollectionPage kind="wrong" />} />
        <Route path="/favorites" element={<CollectionPage kind="favorite" />} />
        <Route path="/tricky" element={<CollectionPage kind="tricky" />} />
        <Route path="/play" element={<PlayPage />} />
        <Route path="/exam" element={<ExamIntroPage />} />
        <Route path="/result/:id" element={<ResultPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/rules" element={<RulesPage />} />
        <Route path="/about" element={<AboutPage />} />
      </Routes>
    </>
  )
}
