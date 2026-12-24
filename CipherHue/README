# 🎨 CipherHue – Interactive Image Encryption & Pixel Transformation Laboratory

**✨ Your pixels. Your rules. Your experiment.**

CipherHue is an interactive web-based image encryption and pixel transformation platform designed to make the concepts of image encryption, RGB manipulation and reversible transformations easier to understand through hands-on experimentation.

Instead of treating image encryption as a purely theoretical concept, CipherHue allows users to upload images, experiment with different pixel manipulation techniques, observe how mathematical operations affect individual colour channels, and explore how transformed images can be restored.

It combines visual experimentation with password-based encryption in an educational environment, making it useful for cybersecurity students, developers and anyone interested in understanding how images can be transformed and protected.

---

## 🌟 What is CipherHue?

Images are made up of individual pixels, and each pixel contains colour information represented through Red, Green and Blue (RGB) values.

CipherHue explores how manipulating pixel positions and applying mathematical operations to RGB values can change an image's appearance.

The platform provides an interactive workspace where users can:

- 🖼️ Upload and preview images.
- 🔀 Experiment with pixel rearrangement techniques.
- 🎨 Apply mathematical transformations to RGB values.
- 🔐 Encrypt images using password-based protection.
- 🔍 Inspect individual pixel changes.
- ⚖️ Compare different transformation methods.
- 🔄 Decrypt and restore images.
- 📚 Learn through an optional guided tutorial.

**The goal?** Make image transformation and encryption visual, interactive and beginner-friendly!

---

## 🚀 Features

### 1. 🖼️ Interactive Image Upload

Users can upload their own images and experiment with them directly in the Encryption Lab.

Features include:
- Support for PNG, JPG and JPEG images.
- Drag-and-drop image upload.
- Built-in sample images for experimentation.
- Original image preview.
- Image replacement and reset functionality.

### 2. 🔀 Pixel Rearrangement

CipherHue allows users to experiment with different ways of changing pixel positions within an image.

| Technique | Description |
|---|---|
| 🪞 Mirror Swapping | Reverses pixel positions horizontally or vertically. |
| 🔷 Diagonal Swapping | Rearranges pixels using a diagonal mapping pattern. |
| 🌀 Spiral Rearrangement | Reorders pixels following a spiral traversal pattern. |
| ↔️ Row and Column Rotation | Circularly shifts selected rows or columns. |

These methods demonstrate how changing the spatial arrangement of pixels can significantly alter an image's appearance.

### 3. 🎨 Mathematical RGB Transformations

Each pixel contains three colour channels: Red, Green and Blue.

CipherHue provides mathematical operations that modify these channel values.

| Operation | Description |
|---|---|
| ➕ Modular Addition | Adds a selected value to RGB channels using modulo 256. |
| ➖ Modular Subtraction | Subtracts a selected value from RGB channels using modulo 256. |
| 🌈 RGB Channel Rotation | Changes the arrangement of the RGB channels. |
| 🎭 Colour Complement | Replaces each channel value C with 255 − C. |
| ✖️ Reversible Multiplication | Uses mathematically valid reversible multiplication parameters. |

These operations help users understand how mathematical transformations influence the colour composition of an image.

### 4. 🔐 Password-Based Image Encryption

CipherHue incorporates password-based encryption to provide an additional layer of protection beyond visual pixel transformations.

Users can:
- Set an encryption password.
- Confirm their password before encryption.
- Show or hide password input.
- Receive password validation and strength feedback.
- Encrypt images using password-derived cryptographic keys.
- Decrypt encrypted files using the correct password.
- Receive an error when an incorrect password is provided.

The password-based encryption process uses the browser's Web Crypto API, with AES-GCM authenticated encryption and PBKDF2-based key derivation.

A unique salt and nonce are generated for each encryption operation.

The encrypted output retains the information required for subsequent decryption, allowing users to download an encrypted file and upload it again when they want to restore their image.

**🔎 What makes this important?**

The password is not simply a visual setting. It is used in the cryptographic key derivation process.

### 5. 🔍 Interactive Pixel Inspection

Ever wondered what actually happens to an individual pixel during encryption?

The Pixel Inspection panel lets users examine individual pixels and understand what changes during image transformation.

Users can inspect:
- Pixel coordinates (X, Y).
- Original RGB values.
- Transformed RGB values.
- Corresponding pixel positions, where applicable.
- The transformation method applied.

This feature makes the underlying pixel manipulation process easier to understand instead of displaying only the final transformed image.

### 6. 🖼️ Original vs. Transformed Image Comparison

CipherHue provides side-by-side image previews to help users understand the effects of different transformations.

Users can:
- View the original image.
- Compare it with the transformed image.
- Observe changes in pixel arrangement and colour.
- Examine the restored image after decryption.

See the transformation, understand the difference!

### 7. ⚗️ Algorithm Playground

The Algorithm Playground provides an environment for experimenting with and comparing different transformation techniques.

Users can:
- Select different transformation methods.
- Apply methods to the same image.
- Compare their visual results.
- Examine differences in RGB values.
- Explore how different operations affect the same input image.

It encourages experimentation and helps users develop a better understanding of image manipulation techniques.

### 8. 🔄 Reverse Transformation and Restoration

CipherHue demonstrates the importance of reversibility in image transformations.

For supported reversible operations, the corresponding inverse transformation can be applied to reconstruct the original image.

The application also provides restoration verification by comparing the restored output against the original image when the original is available in the current session.

This helps users understand why inverse operations and accurate parameter handling are important.

### 9. 🧭 Guided Mode – Learn Before You Experiment!

Not familiar with image encryption? No worries!

CipherHue includes an optional **Guided Mode** that helps first-time users understand the application.

It offers two learning experiences:

**🎬 Watch Demo**
- A visual demonstration of the complete workflow.
- Shows image upload, transformation selection, password setup, encryption and decryption.
- Helps users understand the application before experimenting.

**👣 Interactive Step-by-Step Guide**
- Highlights relevant interface controls.
- Explains what each control does.
- Guides users through uploading, transforming, encrypting and restoring an image.
- Includes navigation controls to move between steps or skip the tutorial.

Users can switch Guided Mode ON or OFF at any time.

Prefer figuring things out yourself? Simply turn it off and explore CipherHue independently!

### 10. 🛡️ Browser-Based Privacy

CipherHue prioritises local image processing and user privacy.

Its intended privacy approach includes:
- Processing images locally in the browser.
- No mandatory registration or login.
- No unnecessary remote image uploads.
- No remote storage of uploaded images.
- Session-based experimentation.
- User-controlled image removal and reset.

---

## 🧪 How to Use CipherHue

Ready to experiment? Here's how!

| Step | What to do |
|---|---|
| 1️⃣ | Open CipherHue and enable Guided Mode if you need help. |
| 2️⃣ | Upload an image or choose a built-in sample. |
| 3️⃣ | Select a pixel rearrangement method. |
| 4️⃣ | Choose a mathematical RGB transformation. |
| 5️⃣ | Enter and confirm your encryption password. |
| 6️⃣ | Click **Encrypt Image** and explore the transformed output. |
| 7️⃣ | Use Pixel Inspection to examine individual changes. |
| 8️⃣ | Enter the correct password and decrypt the image. |
| 9️⃣ | Verify restoration and download your results. |

---

## 🧰 Technology and Concepts

CipherHue brings together concepts from image processing, mathematical transformations and browser-based cryptography.

| Technology / Concept | Purpose |
|---|---|
| 🌐 Web Technologies | Interactive application development and browser-based image handling. |
| 🧩 Pixel Manipulation | Rearranging image pixels through position mapping. |
| 🌈 RGB Colour Model | Working with individual red, green and blue channel values. |
| ➗ Modular Arithmetic | Applying reversible mathematical operations to colour channels. |
| 🔑 Web Crypto API | Browser-native cryptographic functionality. |
| 🔐 AES-GCM | Authenticated encryption for password-protected image data. |
| 🔒 PBKDF2 | Deriving cryptographic keys from user-provided passwords. |
| 🎨 Interactive UI/UX | Guided tutorials, visual comparisons and pixel inspection. |

---

## 💡 Why CipherHue?

Image encryption can be difficult to understand when explained only through mathematical formulas or theoretical concepts.

CipherHue approaches the subject differently by allowing users to interact directly with images and observe the effects of individual transformations.

It brings together three important learning experiences:

1. **🧪 Experimentation:** Explore how different pixel and RGB transformations affect images.
2. **👁️ Visualisation:** Observe changes through image comparisons and individual pixel inspection.
3. **📖 Understanding:** Learn about reversible transformations and password-based cryptographic protection through an interactive interface.

The project was developed to make these concepts more approachable while encouraging practical exploration.

---

## ⚙️ Running the Project Locally

Want to explore the code or run CipherHue on your own machine?

**1. Clone the repository**

```bash
git clone <repository-url>
```

**2. Navigate into the project directory**

```bash
cd CipherHue
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open the application**

Visit the local URL displayed in your terminal, usually:

```text
http://localhost:3000
```

*Note: These commands assume an npm-based development setup. Refer to the project's package.json for the actual scripts and requirements.*

---

## ⚠️ Limitations and Responsible Use

CipherHue is primarily an educational and experimental platform.

- Custom pixel rearrangement and RGB mathematical transformations demonstrate image manipulation concepts; they should not independently be considered secure cryptographic encryption.
- Password-based protection uses a separate cryptographic layer.
- Users should follow good password practices and keep their passwords safe.
- The application is not intended to replace professionally reviewed encryption systems or serve as a production-grade solution for protecting highly sensitive information.
- If the encryption password is lost, the password-protected output cannot be recovered through the application.

---

## 🔮 Future Scope

Some potential areas for further development:

- Additional reversible pixel transformation algorithms.
- More advanced pixel visualisation techniques.
- Expanded algorithm comparison capabilities.
- More interactive educational demonstrations.
- Additional image formats and processing options.
- Improved performance for high-resolution images.

---

## 📌 Project Information

| Detail | Information |
|---|---|
| **Project Name** | CipherHue |
| **Category** | Image Encryption · Image Processing · Cybersecurity Education |
| **Purpose** | Interactive exploration of pixel transformations, RGB mathematics and password-based image encryption. |
| **Developed as part of** | SkillCraft Technology Internship Projects |

---

### 💙 CipherHue

**Your pixels. Your rules. Your experiment.**

*EXPLORE • LEARN • EXPERIMENT*

---

## Copyright & Usage Disclaimer

© 2026 Chinmayee Sankaran. All Rights Reserved.

This project, **CipherHue**, was developed as part of the SkillCraft internship program.

The source code and associated materials are provided for educational and demonstration purposes only.

- You may view the repository for learning and reference.
- Copying, redistributing, modifying, or using this project, in whole or in part, for commercial or personal purposes without prior written permission from the author is not permitted.
- Proper credit must be given to the original author if permission is granted for any form of reuse.

Unauthorized reproduction or distribution of this project or its contents is prohibited.
