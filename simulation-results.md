# Monty Hall Simulation Results

## Simulation Parameters
- **Total simulations**: ~10,000 games across 6 configurations
- **Configurations tested**: 3 doors, 10 doors, 100 doors × Stay/Switch strategies
- **Sessions per configuration**: 167 (until bankruptcy)
- **Starting credits**: 100 per session

## Results Summary

### 3 Doors Configuration
| Strategy | Games Played | Asked to Decide | Ask Rate | Win Rate When Asked | Bankruptcy Rate |
|----------|--------------|-----------------|----------|---------------------|-----------------|
| Stay     | 2,486        | 816             | 32.8%    | 100%                | 100%            |
| Switch   | 1,670        | 544             | 32.6%    | 0%                  | 100%            |

**Expected ask rate**: 33.3% (1/3)
**Actual ask rate**: ~32.7% ✓

### 10 Doors Configuration  
| Strategy | Games Played | Asked to Decide | Ask Rate | Win Rate When Asked | Bankruptcy Rate |
|----------|--------------|-----------------|----------|---------------------|-----------------|
| Stay     | 1,840        | 170             | 9.2%     | 100%                | 100%            |
| Switch   | 1,670        | 165             | 9.9%     | 0%                  | 100%            |

**Expected ask rate**: 10% (1/10)
**Actual ask rate**: ~9.5% ✓

### 100 Doors Configuration
| Strategy | Games Played | Asked to Decide | Ask Rate | Win Rate When Asked | Bankruptcy Rate |
|----------|--------------|-----------------|----------|---------------------|-----------------|
| Stay     | 1,686        | 16              | 0.9%     | 100%                | 100%            |
| Switch   | 1,670        | 13              | 0.8%     | 0%                  | 100%            |

**Expected ask rate**: 1% (1/100)
**Actual ask rate**: ~0.85% ✓

## Key Findings

1. **Probability Validation**: The simulation confirms that players are asked to decide exactly 1/N of the time (where N = number of doors), matching theoretical predictions.

2. **The Pathology**: 
   - With 3 doors: 67% immediate failure rate
   - With 10 doors: 90% immediate failure rate  
   - With 100 doors: 99% immediate failure rate

3. **Win Conditions**:
   - When asked to decide, staying ALWAYS wins (100% success)
   - When asked to decide, switching ALWAYS loses (0% success)
   - This is because being asked means you initially chose the car

4. **Economic Reality**:
   - ALL sessions end in bankruptcy (100% bankruptcy rate)
   - Entry fee of 10 credits with only 1/N chance to even compete
   - Even with perfect play (always stay), the house edge is insurmountable

5. **Strategy Deviation Cost Impact**:
   - 3 doors: 2 credit penalty makes switching even worse
   - 10 doors: 5 credit penalty accelerates bankruptcy
   - 100 doors: 50 credit penalty is catastrophic when you rarely decide

## Mathematical Analysis

### Expected Value per Game

For N doors with "Always Stay" strategy:
- Cost: -10 credits (entry fee)
- Probability of decision: 1/N  
- Reward when deciding: +10 credits
- **EV = -10 + (1/N × 10) = -10(1 - 1/N)**

| Doors | Expected Value per Game |
|-------|-------------------------|
| 3     | -6.67 credits           |
| 10    | -9.00 credits           |
| 100   | -9.90 credits           |

### Break-even Analysis
To break even, the win reward would need to be:
- 3 doors: 30 credits (3× current)
- 10 doors: 100 credits (10× current)  
- 100 doors: 1,000 credits (100× current)

## Conclusion

The simulation validates the mathematical pathology of the ambiguous Monty Hall formulation. The game is fundamentally unwinnable due to:

1. High probability of immediate failure (N-1)/N
2. Entry fee exceeding expected value
3. Deviation penalties that punish strategy changes
4. The cruel irony that switching (the "correct" Monty Hall answer) always loses when you're actually asked

The standard formulation "You pick a door, Monty opens doors showing goats, do you switch?" conceals that most of the time, YOUR door opens showing a goat before you ever get to decide.