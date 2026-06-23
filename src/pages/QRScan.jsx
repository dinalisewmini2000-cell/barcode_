import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function QRScan() {
    const navigate = useNavigate();
    const [useCamera, setUseCamera] = useState(false);
    const videoRef = useRef(null);
    const streamRef = useRef(null);

    const startCamera = async () => {
        setUseCamera(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            console.error("Camera access error:", err);
            alert("Could not access the camera. Please check your browser permissions.");
            setUseCamera(false);
        }
    };

    const capturePhoto = () => {
        if (!videoRef.current) return;
        const canvas = document.createElement("canvas");
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const imageUrl = canvas.toDataURL("image/jpeg");
        localStorage.setItem("barcodeImage", imageUrl);
        stopCamera();
        navigate("/crop");
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setUseCamera(false);
    };

    useEffect(() => {
        return () => stopCamera();
    }, []);

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const imageUrl = URL.createObjectURL(file);
        localStorage.setItem("barcodeImage", imageUrl);
        navigate("/crop");
    };

    return (
        <div className="page">
            <div style={styles.card}>
                <div className="step">Step 1 of 3</div>
                <h1 style={styles.title}>Barcode Verification System</h1>

                <p style={styles.description}>
                    Take a live photo or upload an image of the barcode to crop and extract the serial number.
                </p>

                <div 
                    style={styles.cameraBox} 
                    onClick={!useCamera ? startCamera : undefined}
                >
                    {useCamera ? (
                        <video 
                            ref={videoRef}
                            autoPlay
                            playsInline
                            style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "8px" }} 
                        />
                    ) : (
                        <div style={{ cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", color: "#475569" }}>
                            <span style={{ fontSize: "32px", marginBottom: "8px" }}>📷</span>
                            <span style={{ fontWeight: "500" }}>Click to Start Camera Preview</span>
                        </div>
                    )}
                </div>

                {useCamera ? (
                    <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
                        <button style={{ ...styles.button, background: "#10b981", margin: 0, flex: 1 }} onClick={capturePhoto}>
                            Capture Photo
                        </button>
                        <button style={{ ...styles.button, background: "#ef4444", margin: 0, flex: 1 }} onClick={stopCamera}>
                            Stop Camera
                        </button>
                    </div>
                ) : (
                    <button style={styles.button} onClick={startCamera}>
                        Start Camera
                    </button>
                )}

                <label style={styles.uploadBtn}>
                    Upload Barcode Image
                    <input 
                        type="file" 
                        accept="image/*" 
                        hidden 
                        onChange={handleFileUpload} 
                    />
                </label>
            </div>
        </div>
    );
}

const styles = {
    card: {
        background: "white",
        width: "500px",
        padding: "40px 30px",
        borderRadius: "16px",
        textAlign: "center",
        boxShadow: "0px 10px 25px rgba(0,0,0,0.05)"
    },

    title: {
        margin: "0 0 10px 0",
        fontSize: "24px",
        color: "#0f172a"
    },
    
    description: {
        margin: "0 0 25px 0",
        color: "#64748b",
        fontSize: "15px"
    },

    cameraBox: {
        height: "250px",
        border: "3px dashed #3b82f6",
        borderRadius: "12px",
        margin: "0 0 25px 0",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#eff6ff",
        overflow: "hidden"
    },

    button: {
        width: "100%",
        padding: "14px",
        background: "#2563eb",
        color: "white",
        border: "none",
        borderRadius: "10px",
        cursor: "pointer",
        marginBottom: "15px",
        fontWeight: "600",
        fontSize: "15px",
        transition: "background 0.2s"
    },

    uploadBtn: {
        width: "100%",
        padding: "14px",
        border: "1px solid #cbd5e1",
        background: "white",
        color: "#475569",
        borderRadius: "10px",
        cursor: "pointer",
        display: "inline-block",
        fontWeight: "600",
        fontSize: "15px",
        transition: "background 0.2s"
    }
};