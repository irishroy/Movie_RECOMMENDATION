// File: client/src/utils/faceapi-helper.js

import * as faceapi from 'face-api.js';

// This is a flag to ensure we only load the models once
let modelsLoaded = false;

export const loadFaceApiModels = async () => {
  // If the models are already loaded, we don't need to do anything
  if (modelsLoaded) {
    return true;
  }

  try {
    // FIX: The two incorrect lines that caused the crash have been REMOVED.
    // The library will correctly start its own "backend" engine when we load the models.
    // This is the simplest and most reliable way.
    
    // Now we load the models from the /public/models folder
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
      faceapi.nets.faceExpressionNet.loadFromUri('/models')
    ]);

    modelsLoaded = true; // Set the flag to true after successful loading
    return true; // Return true to signal that the AI is ready

  } catch (error) {
    console.error('Failed to load face-api models', error);
    modelsLoaded = false;
    return false; // Return false if something went wrong
  }
};