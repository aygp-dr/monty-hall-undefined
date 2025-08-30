use rand::Rng;
use serde::{Deserialize, Serialize};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
#[derive(Debug, Clone, Copy)]
pub enum Strategy {
    Stay,
    Switch,
    Optimal,
    Random,
}

#[derive(Serialize, Deserialize)]
pub struct GameResult {
    pub games_played: u32,
    pub wins: u32,
    pub times_asked: u32,
    pub ask_rate: f64,
    pub win_rate: f64,
    pub final_credits: i32,
    pub net_change: i32,
    pub credit_history: Vec<i32>,
    pub log: Vec<LogEntry>,
}

#[derive(Serialize, Deserialize)]
pub struct LogEntry {
    pub game: u32,
    pub entry_type: String,
    pub message: String,
}

#[wasm_bindgen]
pub struct MontyHallSimulator {
    rng: rand::rngs::ThreadRng,
}

#[wasm_bindgen]
impl MontyHallSimulator {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Self {
        MontyHallSimulator {
            rng: rand::thread_rng(),
        }
    }

    pub fn simulate_ambiguous(&mut self, doors: u32, strategy: Strategy, num_games: u32) -> JsValue {
        let mut credits = 100i32;
        let mut wins = 0u32;
        let mut times_asked = 0u32;
        let mut games_played = 0u32;
        let mut credit_history = vec![100];
        let mut log = Vec::new();
        let deviation_cost = ((doors + 1) / 2) as i32;

        while games_played < num_games && credits >= 10 {
            games_played += 1;
            credits -= 10;

            let car_position = self.rng.gen_range(0..doors);
            let player_choice = self.rng.gen_range(0..doors);

            if player_choice == car_position {
                times_asked += 1;

                let action = match strategy {
                    Strategy::Optimal => Strategy::Stay,
                    _ => strategy,
                };

                match action {
                    Strategy::Stay => {
                        wins += 1;
                        credits += 10;
                        log.push(LogEntry {
                            game: games_played,
                            entry_type: "win".to_string(),
                            message: format!("Game {}: Asked to decide, stayed and won! (+10)", games_played),
                        });
                    }
                    Strategy::Switch => {
                        if matches!(strategy, Strategy::Stay) {
                            credits -= deviation_cost;
                        }
                        log.push(LogEntry {
                            game: games_played,
                            entry_type: "loss".to_string(),
                            message: format!(
                                "Game {}: Asked to decide, switched and lost (-{})",
                                games_played,
                                if matches!(strategy, Strategy::Stay) { deviation_cost } else { 0 }
                            ),
                        });
                    }
                    _ => {}
                }
            } else {
                log.push(LogEntry {
                    game: games_played,
                    entry_type: "loss".to_string(),
                    message: format!("Game {}: Door opened showing goat (immediate loss)", games_played),
                });
            }

            credit_history.push(credits);
        }

        let result = GameResult {
            games_played,
            wins,
            times_asked,
            ask_rate: if games_played > 0 { times_asked as f64 / games_played as f64 } else { 0.0 },
            win_rate: if games_played > 0 { wins as f64 / games_played as f64 } else { 0.0 },
            final_credits: credits,
            net_change: credits - 100,
            credit_history,
            log: log.into_iter().rev().take(10).rev().collect(),
        };

        serde_wasm_bindgen::to_value(&result).unwrap()
    }

    pub fn simulate_standard(&mut self, doors: u32, strategy: Strategy, num_games: u32) -> JsValue {
        let mut credits = 100i32;
        let mut wins = 0u32;
        let mut credit_history = vec![100];
        let mut log = Vec::new();
        let mut games_played = 0u32;

        while games_played < num_games && credits >= 10 {
            games_played += 1;
            credits -= 10;

            let car_position = self.rng.gen_range(0..doors);
            let player_choice = self.rng.gen_range(0..doors);

            let action = match strategy {
                Strategy::Random => {
                    if self.rng.gen_bool(0.5) {
                        Strategy::Stay
                    } else {
                        Strategy::Switch
                    }
                }
                _ => strategy,
            };

            let won = (player_choice == car_position && matches!(action, Strategy::Stay))
                || (player_choice != car_position && matches!(action, Strategy::Switch));

            if won {
                wins += 1;
                credits += 10;
                log.push(LogEntry {
                    game: games_played,
                    entry_type: "win".to_string(),
                    message: format!(
                        "Game {}: {} and won! (+10)",
                        games_played,
                        if matches!(action, Strategy::Stay) { "Stayed" } else { "Switched" }
                    ),
                });
            } else {
                log.push(LogEntry {
                    game: games_played,
                    entry_type: "loss".to_string(),
                    message: format!(
                        "Game {}: {} and lost",
                        games_played,
                        if matches!(action, Strategy::Stay) { "Stayed" } else { "Switched" }
                    ),
                });
            }

            credit_history.push(credits);
        }

        let result = GameResult {
            games_played,
            wins,
            times_asked: games_played,
            ask_rate: 1.0,
            win_rate: if games_played > 0 { wins as f64 / games_played as f64 } else { 0.0 },
            final_credits: credits,
            net_change: credits - 100,
            credit_history,
            log: log.into_iter().rev().take(10).rev().collect(),
        };

        serde_wasm_bindgen::to_value(&result).unwrap()
    }

    pub fn calculate_deviation_cost(doors: u32) -> u32 {
        (doors + 1) / 2
    }
}
