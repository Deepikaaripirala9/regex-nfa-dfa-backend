const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const automataRoutes = require('./routes/automata');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/api', automataRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});