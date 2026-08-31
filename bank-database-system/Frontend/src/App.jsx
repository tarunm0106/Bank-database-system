// src/App.jsx - Main Application with Routing
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Accounts from './pages/Accounts';
import Transactions from './pages/Transactions';

function Layout({ children }) {
  return (
    <div className="flex min-h-screen" style={{ background: '#0a0e2e' }}>
      <Sidebar />
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 pt-16 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout><Dashboard /></Layout>} />
      <Route path="/customers" element={<Layout><Customers /></Layout>} />
      <Route path="/accounts" element={<Layout><Accounts /></Layout>} />
      <Route path="/transactions" element={<Layout><Transactions /></Layout>} />
    </Routes>
  );
}
