# 🔐 Password Strength Checker

A comprehensive web application that evaluates password strength based on security best practices and provides real-time feedback for improvement.

## ✨ Features

### ✅ Stage 1 - Basic Checks
- **Length validation** (minimum 8 characters, recommended 12+)
- **Character diversity** checks for uppercase, lowercase, numbers, and special characters
- **Visual strength indicator** with color-coded progress bar
- **Real-time feedback** as you type

### ✅ Stage 2 - Advanced Analysis
- **Common password detection** against a database of 1000+ weak passwords
- **Pattern detection** for repeated characters and sequential sequences
- **Entropy calculation** using mathematical formulas
- **Intelligent suggestions** for password improvement

### ✅ Stage 3 - Professional Features
- **HaveIBeenPwned integration** to check against 12+ billion breached passwords
- **Strong password generator** with customizable options
- **Dark mode support** with theme persistence
- **Mobile-responsive design** using Tailwind CSS
- **Copy-to-clipboard** functionality for generated passwords

## 🚀 Quick Start

### Prerequisites
- Python 3.7 or higher
- pip (Python package installer)

### Installation

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd Password-Strength
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**
   ```bash
   python app.py
   ```

4. **Open your browser**
   Navigate to `http://localhost:5000`

## 📋 Usage

### Checking Password Strength
1. Enter your password in the input field
2. Watch real-time analysis update as you type
3. Review the strength indicator and suggestions
4. Check if your password appears in data breaches

### Generating Strong Passwords
1. Click "Generate Strong Password"
2. Copy the generated password using the copy button
3. Use it for your accounts (store in a password manager!)

## 🔧 Technical Details

### Architecture
- **Backend**: Flask (Python web framework)
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Tailwind CSS for responsive design
- **APIs**: HaveIBeenPwned API for breach checking

### Security Features
- **Zero-knowledge design**: Passwords are never stored or logged
- **K-anonymity**: Uses SHA-1 prefix for HaveIBeenPwned queries
- **HTTPS-ready**: Compatible with SSL/TLS deployment
- **Input sanitization**: Prevents XSS and injection attacks

### API Endpoints
- `POST /check` - Analyze password strength
- `GET /generate` - Generate a strong password

## 🎯 Scoring System

| Factor | Points | Description |
|--------|--------|-------------|
| Length | 0-2 | <8 chars (0), 8-11 (1), 12+ (2) |
| Character Types | 0-4 | Lowercase, uppercase, numbers, special chars |
| Patterns | 0-2 | Penalty for repeated/sequential characters |
| Common Passwords | 0-2 | Penalty for known weak passwords |

**Strength Levels:**
- **Weak**: 0-59%
- **Medium**: 60-79%
- **Strong**: 80-100%

## 🛠️ Customization

### Adding Custom Weak Passwords
Edit the `common_passwords` set in `app.py`:
```python
self.common_passwords = {
    '123456', 'password', 'your-custom-passwords', ...
}
```

### Modifying Password Generator
Adjust the `generate_strong_password` method in `app.py`:
```python
def generate_strong_password(self, length=16):  # Change default length
    # Customize character sets
    alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
```

## 📱 Mobile Support

The application is fully responsive and works on:
- 📱 Smartphones (iOS, Android)
- 📱 Tablets (iPad, Android tablets)
- 💻 Desktop browsers (Chrome, Firefox, Safari, Edge)

## 🔍 Browser Compatibility

- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+
- ✅ Mobile browsers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📊 Performance

- **Response time**: <200ms for password analysis
- **API calls**: Cached and debounced for optimal performance
- **Bundle size**: <50KB (excluding external CDN resources)

## 🚨 Security Considerations

- **Never use** this tool on public computers
- **Always verify** the URL starts with `https://` in production
- **Use a password manager** for storing generated passwords
- **Regularly update** dependencies for security patches

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- [HaveIBeenPwned](https://haveibeenpwned.com/) for the breach database
- [Tailwind CSS](https://tailwindcss.com/) for the styling framework
- [Font Awesome](https://fontawesome.com/) for icons

---

**Made with ❤️ for better password security**