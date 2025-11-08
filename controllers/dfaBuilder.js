function epsilonClosure(states, transitions) {
  const stack = [...states];
  const closure = new Set(states);

  while (stack.length) {
    const state = stack.pop();
    for (const t of transitions) {
      if (t.from === state && t.symbol === 'ε' && !closure.has(t.to)) {
        closure.add(t.to);
        stack.push(t.to);
      }
    }
  }

  return Array.from(closure);
}

function move(states, symbol, transitions) {
  const result = new Set();
  for (const state of states) {
    for (const t of transitions) {
      if (t.from === state && t.symbol === symbol) {
        result.add(t.to);
      }
    }
  }
  return Array.from(result);
}

function nfaToDFA(nfa) {
  const symbols = Array.from(
    new Set(nfa.transitions.map(t => t.symbol).filter(s => s !== 'ε'))
  );

  const startClosure = epsilonClosure([nfa.start], nfa.transitions);
  const dfaStates = [];
  const dfaTransitions = [];
  const stateMap = {};
  const queue = [];

  const startKey = startClosure.sort().join(',');
  stateMap[startKey] = `D0`;
  dfaStates.push(`D0`);
  queue.push({ name: `D0`, states: startClosure });

  let stateCount = 1;

  while (queue.length) {
    const { name, states } = queue.shift();

    for (const symbol of symbols) {
      const moveResult = move(states, symbol, nfa.transitions);
      const closure = epsilonClosure(moveResult, nfa.transitions);
      if (closure.length === 0) continue;

      const key = closure.sort().join(',');
      if (!stateMap[key]) {
        const newState = `D${stateCount++}`;
        stateMap[key] = newState;
        dfaStates.push(newState);
        queue.push({ name: newState, states: closure });
      }

      dfaTransitions.push({
        from: name,
        to: stateMap[key],
        symbol,
      });
    }
  }

  const acceptStates = Object.entries(stateMap)
    .filter(([key, name]) =>
      key.split(',').some(s => nfa.accept.includes(s))
    )
    .map(([_, name]) => name);

  return {
    states: dfaStates,
    transitions: dfaTransitions,
    start: 'D0',
    accept: acceptStates,
  };
}

module.exports = { nfaToDFA };