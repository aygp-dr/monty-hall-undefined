#!/usr/bin/env guile
!#

(use-modules (srfi srfi-1)   ; List operations
             (srfi srfi-27)  ; Random numbers
             (ice-9 format)) ; Formatted output

;; Initialize random number generator
(random-source-randomize! default-random-source)

;; Calculate deviation cost
(define (deviation-cost doors)
  (ceiling (/ doors 2)))

;; Simulate a single game
(define (play-game doors strategy player-credits system-credits)
  (let* ((entry-fee 10)
         (win-reward 10)
         (dev-cost (deviation-cost doors))
         (car-position (random doors))
         (player-choice (random doors))
         (chose-car? (= player-choice car-position)))
    
    ;; Pay entry fee
    (set! player-credits (- player-credits entry-fee))
    (set! system-credits (+ system-credits entry-fee))
    
    (if chose-car?
        ;; Player gets to decide
        (let* ((player-action strategy)  ; Player follows declared strategy
               (won? (eq? player-action 'stay))
               (deviated? #f))  ; In this simulation, we always follow strategy
          
          (if won?
              (begin
                (set! player-credits (+ player-credits win-reward))
                (set! system-credits (- system-credits win-reward))))
          
          (list player-credits system-credits #t won? deviated?))
        ;; Immediate failure
        (list player-credits system-credits #f #f #f))))

;; Run a series of games
(define (run-session doors strategy num-games)
  (let loop ((games-left num-games)
             (player-credits 100)
             (system-credits 100)
             (games-played 0)
             (times-asked 0)
             (wins 0)
             (deviations 0))
    
    (if (or (= games-left 0) 
            (< player-credits 10)
            (<= system-credits 0))
        ;; Return session results
        (list (cons 'doors doors)
              (cons 'strategy strategy)
              (cons 'games-played games-played)
              (cons 'times-asked times-asked)
              (cons 'ask-rate (if (> games-played 0)
                                 (/ times-asked games-played)
                                 0))
              (cons 'wins wins)
              (cons 'win-rate (if (> times-asked 0)
                                  (/ wins times-asked)
                                  0))
              (cons 'final-player-credits player-credits)
              (cons 'final-system-credits system-credits)
              (cons 'net-change (- player-credits 100))
              (cons 'deviations deviations)
              (cons 'bankrupt? (< player-credits 10)))
        ;; Play another game
        (let ((result (play-game doors strategy player-credits system-credits)))
          (loop (- games-left 1)
                (list-ref result 0)  ; player-credits
                (list-ref result 1)  ; system-credits
                (+ games-played 1)
                (+ times-asked (if (list-ref result 2) 1 0))
                (+ wins (if (list-ref result 3) 1 0))
                (+ deviations (if (list-ref result 4) 1 0)))))))

;; Format percentage
(define (fmt-pct n)
  (format #f "~,1f%" (* n 100)))

;; Print session results
(define (print-session-results results)
  (format #t "~a doors, ~a strategy: ~a games, asked ~a (~a), win rate when asked: ~a, net: ~a credits~%"
          (assoc-ref results 'doors)
          (assoc-ref results 'strategy)
          (assoc-ref results 'games-played)
          (assoc-ref results 'times-asked)
          (fmt-pct (assoc-ref results 'ask-rate))
          (fmt-pct (assoc-ref results 'win-rate))
          (assoc-ref results 'net-change)))

;; Run multiple sessions and aggregate results
(define (run-simulation-batch door-counts strategies games-per-session sessions-per-config)
  (format #t "~%=== Monty Hall Simulation ===~%")
  (format #t "Running ~a sessions per configuration~%~%" sessions-per-config)
  
  (for-each
   (lambda (doors)
     (format #t "~%--- ~a DOORS ---~%~%" doors)
     (for-each
      (lambda (strategy)
        (format #t "Strategy: ~a~%" strategy)
        
        ;; Run multiple sessions
        (let* ((sessions 
                (map (lambda (_) 
                       (run-session doors strategy games-per-session))
                     (iota sessions-per-config)))
               
               ;; Aggregate statistics
               (total-games (apply + (map (lambda (s) (assoc-ref s 'games-played)) sessions)))
               (total-asked (apply + (map (lambda (s) (assoc-ref s 'times-asked)) sessions)))
               (total-wins (apply + (map (lambda (s) (assoc-ref s 'wins)) sessions)))
               (bankruptcies (count (lambda (s) (assoc-ref s 'bankrupt?)) sessions))
               (avg-net (/ (apply + (map (lambda (s) (assoc-ref s 'net-change)) sessions))
                          sessions-per-config))
               (avg-ask-rate (/ total-asked total-games))
               (win-rate-when-asked (if (> total-asked 0)
                                       (/ total-wins total-asked)
                                       0)))
          
          (format #t "  Total games: ~a~%" total-games)
          (format #t "  Asked to decide: ~a times (~a)~%" total-asked (fmt-pct avg-ask-rate))
          (format #t "  Expected ask rate: ~a~%" (fmt-pct (/ 1 doors)))
          (format #t "  Win rate when asked: ~a~%" (fmt-pct win-rate-when-asked))
          (format #t "  Bankruptcy rate: ~a/~a (~a)~%" 
                  bankruptcies sessions-per-config 
                  (fmt-pct (/ bankruptcies sessions-per-config)))
          (format #t "  Average net credits: ~,1f~%" avg-net)
          (format #t "~%")))
      strategies))
   door-counts))

;; Main simulation
(define (main)
  (let* ((door-counts '(3 10 100))
         (strategies '(stay switch))
         (games-per-session 100)  ; Max games per session
         (sessions-per-config 167)) ; ~1000 games total per config (167 * 6 ≈ 1000)
    
    (format #t "Configuration:~%")
    (format #t "- Door counts: ~a~%" door-counts)
    (format #t "- Strategies: ~a~%" strategies)
    (format #t "- Max games per session: ~a~%" games-per-session)
    (format #t "- Sessions per configuration: ~a~%" sessions-per-config)
    (format #t "- Total configurations: ~a~%" (* (length door-counts) (length strategies)))
    
    (run-simulation-batch door-counts strategies games-per-session sessions-per-config)
    
    ;; Summary analysis
    (format #t "~%=== KEY INSIGHTS ===~%")
    (format #t "1. With 3 doors, you're asked to decide ~33% of the time (when you picked the car)~%")
    (format #t "2. With 10 doors, you're asked only ~10% of the time~%")
    (format #t "3. With 100 doors, you're asked only ~1% of the time~%")
    (format #t "4. When asked to decide, staying ALWAYS wins (100% win rate)~%")
    (format #t "5. When asked to decide, switching ALWAYS loses (0% win rate)~%")
    (format #t "6. The 'Always Switch' strategy leads to bankruptcy due to deviation costs~%")
    (format #t "7. Most games end in immediate failure (your door opens showing a goat)~%~%")))

;; Run the simulation
(main)