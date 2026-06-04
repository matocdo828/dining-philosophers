# 🍽️ Dining Philosophers Simulation with Reinforcement Learning

This project is a web-based simulation of the classic **Dining Philosophers Problem** in Operating Systems.

It demonstrates how multiple philosophers compete for shared resources (forks) and explores different strategies to handle synchronization issues such as deadlock and starvation.

## 🚀 Features

- Interactive visualization using **HTML, CSS, and JavaScript**
- Real-time simulation of 5 philosophers and 5 forks
- State transitions: Thinking → Waiting → Eating
- Fork usage visualization
- Logging system for simulation steps
- Performance statistics (meals, efficiency, steps)
- Reinforcement Learning (Q-Learning) based decision making

## 🧠 AI Approach

The system applies **Reinforcement Learning (Q-Learning)** where:

- Each philosopher is treated as an agent
- Actions: THINK, WAIT, EAT
- Rewards are assigned based on performance:
  - Successful eating: positive reward
  - Waiting: small reward
  - Resource conflict: negative reward

Over time, the agents learn to improve resource usage efficiency and reduce conflicts.

## ⚙️ Technologies Used

- HTML5
- CSS3
- JavaScript (ES6)
- Q-Learning (Reinforcement Learning concept)

## 🎯 Goal

- Simulate process synchronization in Operating Systems
- Demonstrate deadlock and starvation problems
- Apply Reinforcement Learning to improve system performance

## 📊 Result

The simulation shows how intelligent decision-making can:

- Reduce resource conflicts
- Improve system efficiency
- Provide fairer access to shared resources

## ▶️ Run

Open `/tmp/workspace/matocdo828/dining-philosophers/index.html` in a browser.

## 📌 Author Note

This project is developed for educational purposes to understand:

- Operating System synchronization problems
- Resource allocation strategies
- Basic Reinforcement Learning applications in system design
