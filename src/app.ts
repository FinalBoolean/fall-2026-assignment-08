import express from 'express';

export const app = express();

app.use(express.json());

// (Do not modify) Health check endpoint
app.get('/health', function (_, res) {
  res.sendStatus(200);
});

function parseOperand(value: unknown): number | undefined {
  if (typeof value !== 'string' || value.trim() === '') return undefined;

  const operand = Number(value);
  return Number.isFinite(operand) ? operand : undefined;
}

const operations: Record<string, (a: number, b: number) => number> = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b,
  multiply: (a, b) => a * b,
  divide: (a, b) => a / b,
};

for (const [name, calculate] of Object.entries(operations)) {
  app.get(`/api/v1/${name}`, (req, res) => {
    const { a, b } = req.query;
    const left = parseOperand(a);
    const right = parseOperand(b);

    if (left === undefined || right === undefined) {
      res.status(400).json({ error: 'Invalid operands' });
      return;
    }
    if (name === 'divide' && right === 0) {
      res.status(400).json({ error: 'Division by zero' });
      return;
    }

    res.json({ result: calculate(left, right) });
  });
}
