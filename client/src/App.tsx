import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Todolist from './components/Todolist';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/todolist" element={<Todolist />} />
      </Routes>
    </BrowserRouter>
  );
}
