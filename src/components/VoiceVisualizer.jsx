import React, { useEffect, useRef } from 'react';

export default function VoiceVisualizer({ stream, isRecording }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!isRecording || !stream) return;

    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);

    analyser.fftSize = 64;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      const width = canvasRef.current.width;
      const height = canvasRef.current.height;

      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, width, height);
      
      const barWidth = (width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * height;
        // Use MindMate Blue for the bars
        ctx.fillStyle = '#0A558C'; 
        ctx.fillRect(x, height - barHeight, barWidth, barHeight);
        x += barWidth + 2;
      }
      requestAnimationFrame(draw);
    };

    draw();
    return () => audioContext.close();
  }, [isRecording, stream]);

  return (
    <canvas 
      ref={canvasRef} 
      width="200" 
      height="60" 
      className="rounded-xl opacity-80"
    />
  );
}