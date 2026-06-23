import { useState, useRef, useEffect } from "react";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { useNavigate } from "react-router-dom";
import { BrowserMultiFormatReader } from "@zxing/browser";

export default function CropBarcode() {
    const navigate = useNavigate();
    const [imageSrc, setImageSrc] = useState(null);
    // Initialize crop to undefined so user is forced to draw it manually (ensures valid pixel values)
    const [crop, setCrop] = useState();
    const [isScanning, setIsScanning] = useState(false);
    const imgRef = useRef(null);

    useEffect(() => {
        const storedImage = localStorage.getItem("barcodeImage");
        if (storedImage) {
            setImageSrc(storedImage);
        } else {
            navigate("/");
        }
    }, [navigate]);

    const handleAnalyze = async () => {
        if (!imgRef.current || !crop || !crop.width || !crop.height) {
            alert("Please draw a box around the barcode first.");
            return;
        }
        
        setIsScanning(true);

        try {
            const image = imgRef.current;
            const canvas = document.createElement("canvas");
            
            // Calculate scale between rendered image size and actual native image size
            const scaleX = image.naturalWidth / image.width;
            const scaleY = image.naturalHeight / image.height;
            
            // Add a generous white border. 1D Barcodes (UPC, Code 128) absolutely REQUIRE white 
            // space on the left and right (Quiet Zones) to be detectable.
            const padding = 60; 
            const targetWidth = crop.width * scaleX;
            const targetHeight = crop.height * scaleY;

            canvas.width = targetWidth + (padding * 2);
            canvas.height = targetHeight + (padding * 2);
            const ctx = canvas.getContext("2d");

            // Fill pure white background
            ctx.fillStyle = "white";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw cropped segment
            ctx.drawImage(
                image,
                crop.x * scaleX,
                crop.y * scaleY,
                targetWidth,
                targetHeight,
                padding,
                padding,
                targetWidth,
                targetHeight
            );

            const croppedDataUrl = canvas.toDataURL("image/jpeg", 1.0);
            const imgToScan = new Image();
            imgToScan.src = croppedDataUrl;
            
            imgToScan.onload = async () => {
                let foundSerial = null;

                // --- SCAN ATTEMPT 1: Native BarcodeDetector (Handles rotation and blur very well) ---
                if ('BarcodeDetector' in window) {
                    try {
                        const detector = new window.BarcodeDetector();
                        const barcodes = await detector.detect(imgToScan);
                        if (barcodes.length > 0) {
                            foundSerial = barcodes[0].rawValue;
                        }
                    } catch (e) {
                        console.warn("BarcodeDetector failed on crop:", e);
                    }
                }

                // --- SCAN ATTEMPT 2: ZXing Library on the cropped image ---
                if (!foundSerial) {
                    try {
                        const codeReader = new BrowserMultiFormatReader();
                        const result = await codeReader.decodeFromImageElement(imgToScan);
                        foundSerial = result.getText();
                    } catch (e) {
                        console.warn("ZXing failed on crop:", e);
                    }
                }

                // --- SCAN ATTEMPT 3: Fallback to the FULL uncropped image ---
                // Sometimes cropping actually removes too much quiet zone. This acts as a failsafe.
                if (!foundSerial) {
                    try {
                        if ('BarcodeDetector' in window) {
                            const detector = new window.BarcodeDetector();
                            const barcodes = await detector.detect(image);
                            if (barcodes.length > 0) foundSerial = barcodes[0].rawValue;
                        }
                        if (!foundSerial) {
                            const codeReader = new BrowserMultiFormatReader();
                            const result = await codeReader.decodeFromImageElement(image);
                            foundSerial = result.getText();
                        }
                    } catch (e) {
                        console.warn("Full image scan failed:", e);
                    }
                }

                if (foundSerial) {
                    localStorage.setItem("barcodeResult", foundSerial);
                    navigate("/result");
                } else {
                    alert("Could not identify the barcode. The image might be too blurry, or the barcode is angled too sharply. Try taking a straighter, clearer photo.");
                    setIsScanning(false);
                }
            };
        } catch (error) {
            console.error("Cropping error:", error);
            alert("Error extracting crop area.");
            setIsScanning(false);
        }
    };

    if (!imageSrc) return null;

    return (
        <div className="page">
            <div className="card" style={{ width: "auto", minWidth: "500px", maxWidth: "900px" }}>
                <div className="step">Step 2 of 3</div>
                <h1 style={{ marginBottom: "10px", fontSize: "32px" }}>Crop Barcode</h1>
                <p className="subtitle" style={{ marginBottom: "30px", color: "#ef4444", fontWeight: "500" }}>
                    Please click and drag to draw a box around the barcode.
                </p>

                <div style={{ display: "flex", justifyContent: "center", background: "#f8fafc", padding: "20px", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                    <ReactCrop 
                        crop={crop} 
                        onChange={(c) => setCrop(c)}
                    >
                        <img
                            ref={imgRef}
                            src={imageSrc}
                            alt="Crop preview"
                            style={{ maxHeight: "50vh", objectFit: "contain" }}
                            crossOrigin="anonymous" 
                        />
                    </ReactCrop>
                </div>

                <div style={{ display: "flex", gap: "15px", marginTop: "30px" }}>
                    <button
                        className="upload-btn"
                        style={{ background: "#ef4444", border: "none", flex: 1, justifyContent: "center", margin: 0 }}
                        onClick={() => navigate("/")}
                    >
                        Back
                    </button>
                    <button
                        className="upload-btn"
                        style={{ background: "#2563eb", border: "none", flex: 2, justifyContent: "center", margin: 0 }}
                        onClick={handleAnalyze}
                        disabled={isScanning}
                    >
                        {isScanning ? "Scanning Barcode..." : "Analyze Barcode"}
                    </button>
                </div>
            </div>
        </div>
    );
}