let stateId = 0;

function createState() {
  return `q${stateId++}`;
}

function createFragment(start, accept, transitions) {
  return { start, accept, transitions };
}

function regexToNFA(regex) {
  stateId = 0;
  const postfix = toPostfix(regex);
  const stack = [];

  for (const char of postfix) {
    if (char === '*') {
      const frag = stack.pop();
      const start = createState();
      const accept = createState();
      const transitions = [
        { from: start, to: frag.start, symbol: 'ε' },
        { from: start, to: accept, symbol: 'ε' },
        ...frag.transitions,
        { from: frag.accept, to: frag.start, symbol: 'ε' },
        { from: frag.accept, to: accept, symbol: 'ε' },
      ];
      stack.push(createFragment(start, accept, transitions));
    } else if (char === '.') {
      const frag2 = stack.pop();
      const frag1 = stack.pop();
      const transitions = [
        ...frag1.transitions,
        { from: frag1.accept, to: frag2.start, symbol: 'ε' },
        ...frag2.transitions,
      ];
      stack.push(createFragment(frag1.start, frag2.accept, transitions));
    } else if (char === '|') {
      const frag2 = stack.pop();
      const frag1 = stack.pop();
      const start = createState();
      const accept = createState();
      const transitions = [
        { from: start, to: frag1.start, symbol: 'ε' },
        { from: start, to: frag2.start, symbol: 'ε' },
        ...frag1.transitions,
        ...frag2.transitions,
        { from: frag1.accept, to: accept, symbol: 'ε' },
        { from: frag2.accept, to: accept, symbol: 'ε' },
      ];
      stack.push(createFragment(start, accept, transitions));
    } else {
      const start = createState();
      const accept = createState();
      const transitions = [{ from: start, to: accept, symbol: char }];
      stack.push(createFragment(start, accept, transitions));
    }
  }

  const final = stack.pop();
  const states = new Set();
  final.transitions.forEach(t => {
    states.add(t.from);
    states.add(t.to);
  });

  return {
    states: Array.from(states),
    transitions: final.transitions,
    start: final.start,
    accept: [final.accept],
  };
}

// Convert infix regex to postfix using Shunting Yard algorithm
function toPostfix(regex) {
  const precedence = { '|': 1, '.': 2, '*': 3 };
  const output = [];
  const stack = [];

  const explicitConcat = insertConcat(regex);
  for (const char of explicitConcat) {
    if (/[a-zA-Z0-9]/.test(char)) {
      output.push(char);
    } else if (char === '(') {
      stack.push(char);
    } else if (char === ')') {
      while (stack.length && stack[stack.length - 1] !== '(') {
        output.push(stack.pop());
      }
      stack.pop();
    } else {
      while (
        stack.length &&
        precedence[char] <= precedence[stack[stack.length - 1]]
      ) {
        output.push(stack.pop());
      }
      stack.push(char);
    }
  }

  while (stack.length) {
    output.push(stack.pop());
  }

  return output;
}

// Insert explicit concatenation operator '.'
function insertConcat(regex) {
  let result = '';
  for (let i = 0; i < regex.length; i++) {
    const c1 = regex[i];
    result += c1;
    if (i + 1 < regex.length) {
      const c2 = regex[i + 1];
      if (
        (/[a-zA-Z0-9]/.test(c1) || c1 === '*' || c1 === ')') &&
        (/[a-zA-Z0-9]/.test(c2) || c2 === '(')
      ) {
        result += '.';
      }
    }
  }
  return result;
}

module.exports = { regexToNFA };