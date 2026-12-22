require('dotenv').config();
const express = require('express');
const AWS = require('aws-sdk');
const multer = require('multer');
const cors = require('cors');

const { ACCESS_KEY, SECRET_ACCESS_KEY, REGION, AWS_BUCKET_NAME: Bucket } = process.env;
if (!ACCESS_KEY || !SECRET_ACCESS_KEY || !REGION || !Bucket) {
  throw new Error('Configuration S3 incomplète. Consultez .env.example.');
}

const s3 = new AWS.S3({
  accessKeyId: ACCESS_KEY,
  secretAccessKey: SECRET_ACCESS_KEY,
  region: REGION
});
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 }
});
const app = express();
const origins = ['http://localhost:5173', 'http://127.0.0.1:5173'];

// Démonstration locale sans authentification. Ne pas exposer sur Internet.
app.use((req, res, next) => {
  if (!['localhost', '127.0.0.1'].includes(req.hostname)) return res.sendStatus(403);
  if (req.headers.origin && !origins.includes(req.headers.origin)) return res.sendStatus(403);
  next();
});
app.use(cors({ origin: origins }));

function validName(name) {
  return typeof name === 'string' && name.trim() && name.length <= 255 &&
    name !== '.' && name !== '..' && !/[/\\\x00-\x1f\x7f]/.test(name);
}

app.get('/', (_req, res) => res.send('API S3 locale'));

app.get('/list', (_req, res, next) => {
  s3.listObjectsV2({ Bucket }, (error, data) => {
    if (error) return next(error);
    res.json(data.Contents.map(({ Key, Size, LastModified, ETag, StorageClass }) =>
      ({ Key, Size, LastModified, ETag, StorageClass })));
  });
});

app.post('/upload', upload.single('file'), (req, res, next) => {
  if (!validName(req.file?.originalname)) return res.sendStatus(400);
  s3.upload({ Bucket, Key: req.file.originalname, Body: req.file.buffer }, error => {
    if (error) return next(error);
    res.json({ message: 'Fichier envoyé.' });
  });
});

app.get('/download/:fileName', (req, res, next) => {
  const Key = req.params.fileName;
  if (!validName(Key)) return res.sendStatus(400);
  s3.getObject({ Bucket, Key }, (error, data) => {
    if (error) return next(error);
    res.attachment(Key).type('application/octet-stream').send(data.Body);
  });
});

app.delete('/delete/:fileName', (req, res, next) => {
  const Key = req.params.fileName;
  if (!validName(Key)) return res.sendStatus(400);
  s3.deleteObject({ Bucket, Key }, error => {
    if (error) return next(error);
    res.sendStatus(200);
  });
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.sendStatus(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400);
  }
  res.status(502).json({ message: 'Opération S3 impossible.' });
});

app.listen(5000, '127.0.0.1', () => console.log('API locale sur http://localhost:5000'));
