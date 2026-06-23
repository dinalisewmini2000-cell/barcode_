import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Result() {
    const navigate = useNavigate();
    const [result, setResult] = useState("");

    useEffect(() => {
        const storedResult = localStorage.getItem("barcodeResult");
        if (storedResult) {
            setResult(storedResult);
        }
    }, []);

    return (
        <div className="page">
            <div className="card" style={{ textAlign: "center", maxWidth: "600px", width: "100%" }}>
                <div className="step">Step 3 of 3</div>
                <h1 style={{ color: "#10b981", marginBottom: "10px", fontSize: "36px" }}>Barcode Verified</h1>
                <p className="subtitle" style={{ marginBottom: "30px" }}>The barcode has been successfully extracted and decoded.</p>

                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", padding: "40px", borderRadius: "16px", marginTop: "20px", boxShadow: "inset 0 2px 4px 0 rgba(0, 0, 0, 0.02)" }}>
                    <h2 style={{ fontSize: "14px", color: "#64748b", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "15px", fontWeight: "600" }}>Extracted Serial Number</h2>
                    <p style={{ fontSize: "36px", fontWeight: "bold", fontFamily: "monospace", color: "#0f172a", margin: 0 }}>
                        {result || "No Data Found"}
                    </p>
                </div>

                <div style={{ marginTop: "40px", display: "flex", gap: "15px", justifyContent: "center" }}>
                    <button 
                        className="upload-btn" 
                        style={{ background: "#2563eb", border: "none", width: "100%", justifyContent: "center" }}
                        onClick={() => navigate("/")}
                    >
                        Scan Another Product
                    </button>
                </div>
            </div>
        </div>
    );
}