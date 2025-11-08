const express = require('express');
const router = express.Router();
const { regexToNFA } = require('../controllers/regexParser');
const { nfaToDFA } = require('../controllers/dfaBuilder');

router.post('/convert', (req, res) => {
  const { regex, type } = req.body;
  if (!regex || !type) return res.status(400).json({ error: 'Missing input' });

  const nfa = regexToNFA(regex);
  if (type === 'nfa') return res.json(nfa);

  const dfa = nfaToDFA(nfa);
  res.json(dfa);
});

module.exports = router;