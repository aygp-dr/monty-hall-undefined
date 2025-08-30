# Monty Hall Paradox: Ambiguous vs Standard

A WebAssembly-powered simulator exposing the linguistic ambiguity in the Monty Hall Problem's standard formulation.

## The Linguistic Trap

The standard formulation states: **"You pick a door. Monty opens door(s) showing goat(s). Do you switch?"**

This phrasing conceals a critical ambiguity - it doesn't specify that you **always** get to decide. In our "ambiguous" interpretation:
- **67-99% of the time**: Your door opens immediately revealing a goat (game over)
- **1-33% of the time**: You get to decide (only when you initially picked the car)

## Key Discoveries

### 🎭 Ambiguous Rules (What Actually Happens)
- You only decide when you initially picked the car (1/N probability)
- Most games end in immediate failure
- When asked to decide, staying ALWAYS wins (100% win rate)
- When asked to decide, switching ALWAYS loses (0% win rate)
- The famous "always switch" strategy catastrophically fails

### ✅ Standard Rules (What People Think Happens)
- You ALWAYS get to make a decision
- Switching wins (N-1)/N of the time
- The "always switch" strategy is optimal

## The Economic Pathology

With entry fees and deviation penalties:
- **3 doors**: Lose ~6.67 credits per game
- **10 doors**: Lose ~9.00 credits per game  
- **100 doors**: Lose ~9.90 credits per game
- **100% bankruptcy rate** in all configurations

## Live Demo

[Try the simulator](https://aygp-dr.github.io/monty-hall-undefined/)

## Technology Stack

- **Rust + WebAssembly**: High-performance simulations
- **Chart.js**: Interactive visualizations
- **Vanilla JS**: Zero-dependency frontend

## Building from Source

```bash
# Install dependencies
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
cargo install wasm-pack

# Build WASM module
chmod +x build.sh
./build.sh

# Open simulator
open simulator.html
```

## Mathematical Analysis

### Expected Value Formula
For N doors with "Always Stay" strategy:
```
EV = -10 + (1/N × 10) = -10(1 - 1/N)
```

### Decision Probability
- **P(asked to decide)** = 1/N
- **P(immediate failure)** = (N-1)/N

### Deviation Cost
- **Cost to change strategy** = ceil(N/2) credits

## Simulation Results

From 10,000+ games across all permutations:
- Ask rates match theoretical predictions perfectly
- 100% bankruptcy rate across all sessions
- The paradox: When you finally get to decide, the "correct" answer (switch) is always wrong

## Why This Matters

This demonstrates how ambiguous language in probability problems can completely reverse the optimal strategy. The standard Monty Hall formulation implies you always get to make a decision, but what if you don't? The linguistic ambiguity transforms a famous probability puzzle into an unwinnable game.

## License

MIT