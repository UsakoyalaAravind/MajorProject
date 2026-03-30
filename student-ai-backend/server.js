const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const axios = require('axios'); 


const app = express();
const port = 5000;
app.use(cors());
app.use(express.json());


const uploadDir = 'uploads';

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

const extractTextFromPdf = (filePath) => {
  return new Promise((resolve, reject) => {
    console.log(`Extracting text from: ${filePath}`);
    const mockText = "This is the extracted text from the PDF document. It contains information about various subjects including science, technology, engineering, and mathematics that the AI model will process.";
    resolve(mockText);
  });
};

const callAiService = async (text, level, modelType) => {
  try {
    console.log(`Calling AI Service at http://localhost:8000/predict for model: ${modelType}`);
    const response = await axios.post('http://localhost:8000/predict', {
      text: text,
      level: level,
      model_type: modelType
    });
    return response.data;
  } catch (error) {
    console.error(`Error calling AI service: ${error.message}`);
    if (error.code === 'ECONNREFUSED') {
        throw new Error('AI service is not running or is unreachable.');
    }
    throw error;
  }
};


app.get('/', (req, res) => {
    res.status(200).json({ status: 'Main backend server is running successfully' });
});


app.post('/summarize', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }
    const { level } = req.body;
    if (!level) {
        return res.status(400).json({ error: 'Academic level is required.' });
    }

    const filePath = req.file.path;

    
    const extractedText = await extractTextFromPdf(filePath);

    const summaryResult = await callAiService(extractedText, level, 'summarize');
    
    fs.unlinkSync(filePath);

    res.json(summaryResult);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message || 'An internal server error occurred.' });
  }
});


app.post('/generate_quiz', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }
    const { level } = req.body;
     if (!level) {
        return res.status(400).json({ error: 'Academic level is required.' });
    }

    const filePath = req.file.path;

    const extractedText = await extractTextFromPdf(filePath);

    const quizResult = await callAiService(extractedText, level, 'quiz');

    fs.unlinkSync(filePath);

    res.json(quizResult);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message || 'An internal server error occurred.' });
  }
});


app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

// npm run dev