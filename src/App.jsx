import { BrowserRouter, Routes, Route } from "react-router-dom";

import QRScan from "./pages/QRScan";
import CropBarcode from "./pages/CropBarcode";
import Result from "./pages/Result";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<QRScan />} />
        <Route path="/crop" element={<CropBarcode />} />
        <Route path="/result" element={<Result />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;