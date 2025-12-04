import React, { useState, useRef, useEffect } from "react";
import { BrowserMultiFormatReader } from "@zxing/library";

export default function QRScanner() {
  const videoRef = useRef(null);
  const [reader, setReader] = useState(null);
  const [result, setResult] = useState("");
  const [scanning, setScanning] = useState(false);
  const [devices, setDevices] = useState([]);
  const [deviceId, setDeviceId] = useState("");

  useEffect(() => {
    const r = new BrowserMultiFormatReader();
    setReader(r);

    navigator.mediaDevices.enumerateDevices().then((devs) => {
      const cameras = devs.filter((d) => d.kind === "videoinput");
      setDevices(cameras);
      if (cameras.length > 0) setDeviceId(cameras[0].deviceId);
    });

    return () => r.reset();
  }, []);

  const startScan = () => {
    setScanning(true);
    setResult("");

    reader.decodeFromVideoDevice(deviceId, videoRef.current, (res, err) => {
      if (res) {
        setResult(res.getText());
        reader.reset();
        setScanning(false);
      }
    });
  };

  const stopScan = () => {
    reader.reset();
    setScanning(false);
  };

  return (
    <div className="scanner-box">
      <video ref={videoRef} className="video"></video>

      <select
        value={deviceId}
        onChange={(e) => setDeviceId(e.target.value)}
        className="camera-select"
      >
        {devices.map((d, i) => (
          <option key={i} value={d.deviceId}>{d.label || `Camera ${i+1}`}</option>
        ))}
      </select>

      <div className="btn-row">
        {!scanning && (
          <button className="btn start" onClick={startScan}>Start Scan</button>
        )}
        {scanning && (
          <button className="btn stop" onClick={stopScan}>Stop</button>
        )}
      </div>

      {result && (
        <div className="result">
          <h3>Scanned Data:</h3>
          <p>{result}</p>
        </div>
      )}
    </div>
  );
}
