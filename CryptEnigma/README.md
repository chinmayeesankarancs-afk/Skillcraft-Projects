# 🔐 CryptEnigma
### Decode the Past. Uncover the Secret.

CryptEnigma is an interactive cryptography application built around the **Caesar Cipher**, one of the oldest and simplest encryption techniques. It allows users to encrypt and decrypt messages, experiment with letter-shifting techniques through an interactive cipher wheel, and explore the fundamentals of classical cryptography through hands-on interaction.

But there's more to CryptEnigma than a conventional encryption tool.

Hidden within the application is **Become a Speculatore** — an interactive code-breaking game that takes inspiration from Ancient Roman intelligence agents. Players step into the role of a *Speculatore*, intercept encrypted transmissions and attempt to uncover the secret messages hidden within them.

Whether you're exploring encryption for the first time or testing your ability to crack encoded messages, CryptEnigma brings together cryptography, interactive learning and a little bit of mystery.

---

## 🏛️ What is CryptEnigma?

CryptEnigma is designed to make classical encryption easier to understand and more engaging to experiment with.

The application revolves around the Caesar Cipher, a substitution cipher in which each letter of a message is shifted by a fixed number of positions in the alphabet.

For example, with a shift value of 3:

- A becomes D
- B becomes E
- C becomes F

Using the same principle, an original message can be transformed into ciphertext and subsequently recovered through decryption.

CryptEnigma makes this process interactive by combining text-based encryption and decryption with a visual cipher wheel that demonstrates how letter shifting works.

The application also introduces a game-based approach to learning through its hidden Speculatore experience.

## ✨ Key Features

### 1. Caesar Cipher Encryption

Convert ordinary text into encrypted messages using the Caesar Cipher.

- Enter a message in the input field.
- Choose a shift value.
- Encrypt the message using the selected shift.
- View the resulting ciphertext.

The application applies alphabetical shifting while preserving the original spacing and punctuation.

### 2. Caesar Cipher Decryption

Recover the original message from encrypted text.

- Enter the ciphertext.
- Specify the appropriate shift value.
- Decrypt the message to reveal its original plaintext.

This allows users to experiment with different shift values and understand how encryption and decryption work together.

### 3. Interactive Cipher Wheel

CryptEnigma features a functional Caesar Cipher wheel that provides a visual representation of the encryption process.

The wheel consists of two alphabet rings that can be rotated relative to one another to represent different letter shifts.

Users can interact with the wheel to:

- Experiment with different Caesar Cipher shift values.
- Observe how individual letters map between the original and shifted alphabets.
- Understand the relationship between plaintext and ciphertext.
- Manually explore encryption and decryption without relying entirely on numerical shift calculations.

The cipher wheel is also integrated into the Speculatore gameplay experience, where players can use it as a practical decoding instrument to crack intercepted messages.

### 4. Become a Speculatore – The Hidden Game

This is where CryptEnigma takes a different direction.

The term *Speculatores* refers to scouts and intelligence agents in Ancient Rome who were associated with reconnaissance and intelligence gathering.

In CryptEnigma, users get the opportunity to step into their shoes.

Imagine being an intelligence agent in Ancient Rome. A secret transmission has been intercepted, but its contents are encrypted. Your mission is to uncover the original message before the information remains lost in ciphertext.

**Become a Speculatore** transforms the Caesar Cipher into an interactive code-breaking challenge where users must independently analyse and decode encrypted transmissions.

#### How the game works

1. Enter the Speculatore gameplay page through the **Become a Speculatore** button.
2. Choose a difficulty level based on your confidence and cryptography skills.
3. Receive an intercepted message encrypted using the Caesar Cipher.
4. Analyse the ciphertext and determine the correct letter shift.
5. Use the interactive cipher wheel to experiment with different shifts and decode the transmission.
6. Enter your decoded message and submit your answer.
7. Receive feedback based on whether your decoded message matches the original plaintext.

Players can also skip a transmission and move on to another challenge.

#### Three Difficulty Levels

The game offers three difficulty settings, each designed to provide a different level of assistance.

| Difficulty | Gameplay experience |
|---|---|
| **Easy – Guided Intelligence** | Receive helpful clues, including the Caesar Cipher shift value and its direction, to understand and solve the message. |
| **Medium – Restricted Intelligence** | Work with fewer clues. The shift value is not immediately revealed, and players can request limited hints to guide their decoding process. |
| **Hard – Deep Cover** | No shift value or automatic clues are provided. Players must independently identify the encryption shift and decode the transmission. |

The difficulty progression encourages players to move beyond simply following instructions and gradually develop their own code-breaking approach.

#### Gameplay Features

- **Intercepted Transmissions:** Encrypted messages presented as intelligence assignments.
- **Difficulty Selection:** Three levels offering progressively challenging decoding experiences.
- **Interactive Cipher Wheel:** A working decoding instrument that players can manipulate to identify letter shifts.
- **Hint System:** Difficulty-dependent clues to assist players when necessary.
- **Answer Validation:** Checks the decoded message against the original plaintext and provides feedback.
- **Skip Transmission:** Move on to another encrypted challenge.
- **Mission-Based Experience:** An Ancient Roman intelligence-inspired interface that makes each challenge feel like a secret assignment.

The Speculatore game is intended to make cryptography an active learning experience rather than a process of simply entering text and clicking an encryption button.

---

## 🎯 Why Use CryptEnigma?

CryptEnigma is built for people who want to explore encryption beyond theoretical explanations.

It offers several ways to interact with the same cryptographic concept:

- **Learn:** Understand the fundamentals of substitution ciphers and alphabetical shifting.
- **Experiment:** Test different shift values and observe how encrypted messages are generated.
- **Visualise:** Use the cipher wheel to understand the relationship between plaintext and ciphertext.
- **Practise:** Apply your understanding by decrypting messages independently.
- **Challenge yourself:** Enter the Speculatore game and attempt increasingly difficult interception missions.

By combining a practical encryption tool with an interactive game, CryptEnigma makes classical cryptography more approachable, engaging and enjoyable.

## 🛠️ Technologies Used

- **HTML5** – Application structure and interface.
- **CSS3** – Styling, visual design, layouts and animations.
- **JavaScript** – Caesar Cipher implementation, cipher wheel interactions, encryption, decryption and gameplay functionality.

The application uses browser-based technologies and does not require a dedicated backend server for its core functionality.

## 🚀 Getting Started

### Run Locally

**1. Clone the repository**

```bash
git clone <YOUR-GITHUB-REPOSITORY-URL>
```

**2. Navigate to the project directory**

```bash
cd CryptEnigma
```

**3. Open the application**

Open `index.html` directly in your browser, or use the Live Server extension in Visual Studio Code.

**4. Explore CryptEnigma**

Experiment with encryption and decryption, interact with the cipher wheel and enter the Speculatore game to test your code-breaking skills.

## 🔒 A Note on Security

CryptEnigma is an educational project designed to demonstrate classical cryptography concepts.

The Caesar Cipher is a historically significant encryption technique, but it is not secure by modern standards and can be broken easily using frequency analysis or brute-force techniques.

This application should therefore be used for learning and experimentation, not for protecting sensitive or confidential information.

## 🌟 Project Vision

CryptEnigma brings together two different approaches to exploring cryptography: understanding how encryption works and experiencing the challenge of breaking it.

From manually shifting letters on a cipher wheel to stepping into the role of an Ancient Roman intelligence agent, the project aims to make a centuries-old cryptographic technique feel interactive and relevant.

**Every encrypted message holds a secret. Every Speculatore has a mission.**

*Are you ready to decode it?*

## Copyright & Usage Disclaimer

© 2026 Chinmayee Sankaran. All Rights Reserved.

This project, **CryptEnigma**, was developed as part of the SkillCraft internship program.

The source code and associated materials are provided for educational and demonstration purposes only.

- You may view the repository for learning and reference.
- Copying, redistributing, modifying, or using this project, in whole or in part, for commercial or personal purposes without prior written permission from the author is not permitted.
- Proper credit must be given to the original author if permission is granted for any form of reuse.

Unauthorized reproduction or distribution of this project or its contents is prohibited.
