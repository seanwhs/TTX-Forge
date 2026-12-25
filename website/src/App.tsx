import { Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout";
import Home from "./pages/Home";
import Books from "./pages/Books";
import Tutorials from "./pages/Tutorials";
import Training from "./pages/Training";
import AppEmbed from "./pages/AppEmbed";
import Game from "./pages/Game";
import Library from "./pages/Library";
import Progress from "./pages/Progress";
import Worksheets from "./pages/Worksheets";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="books" element={<Books />} />
        <Route path="tutorials" element={<Tutorials />} />
        <Route path="training" element={<Training />} />
        <Route path="app" element={<AppEmbed />} />
        <Route path="game" element={<Game />} />
        <Route path="library" element={<Library />} />
        <Route path="progress" element={<Progress />} />
        <Route path="worksheets" element={<Worksheets />} />
        <Route path="*" element={<Navigate replace to="/" />} />
      </Route>
    </Routes>
  );
}
