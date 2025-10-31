
import React from 'react';
import styles from './DataCard.module.css';

// This uses the Web Speech API for audio
const playAudio = (textToSpeak) => {
  try {
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'hi-IN'; // Set language to Hindi
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  } catch (error) {
    console.error("Speech synthesis failed:", error);
    alert("Audio playback is not supported on this browser.");
  }
};

const DataCard = ({ icon, label, value }) => {
  // Format number with Indian commas
  const formattedValue = new Intl.NumberFormat('en-IN').format(value || 0);

  const handleAudioClick = (e) => {
    // Stop the click from bubbling up (if card itself is clickable)
    e.stopPropagation(); 
    
    // Read out: "Label: Value" (in Hindi)
    const textToSpeak = `${label}: ${formattedValue}`;
    playAudio(textToSpeak);
  };

  return (
    <div className={styles.dataCard}>
      <span className={styles.icon}>{icon}</span>
      {/* 3. Rename the 'h3' class to avoid conflicts */}
      <h3 className={styles.label}>{label}</h3>
      <p className={styles.value}>{formattedValue}</p>
      <button onClick={handleAudioClick} className={styles.audioButton}>
        🔊 सुनें (Listen)
      </button>
    </div>
  );
};

export default DataCard;