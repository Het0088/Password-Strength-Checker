from flask import Flask, request, jsonify, render_template
import re
import math
import hashlib
import requests
import secrets
import string
from typing import Dict, List, Tuple

app = Flask(__name__)

class PasswordStrengthChecker:
    def __init__(self):
        self.common_passwords = {
            '123456', 'password', '123456789', '12345678', '12345', 'qwerty',
            'abc123', 'football', 'monkey', 'letmein', 'dragon', '111111',
            'baseball', 'iloveyou', 'trustno1', '1234567', 'sunshine',
            'master', 'hello', 'freedom', 'whatever', 'shadow', 'superman',
            'michael', 'mustang', 'access', '696969', 'batman', 'daniel',
            'hunter', 'buster', 'soccer', 'harley', 'andrew', 'michelle',
            'jessica', 'charlie', 'ginger', 'summer', 'phoenix', 'maggie',
            'princess', 'computer', 'amanda', 'jordan', 'cookie', 'taylor',
            'matthew', 'nicole', 'chelsea', 'biteme', 'george', 'charles',
            'asshole', 'danielle', 'austin', 'thomas', 'hannah', 'ashley',
            'nicole', 'madison', 'hunter', 'password1', 'welcome', 'admin',
            'flower', 'starwars', 'password123', 'qwerty123', 'dragon123',
            'baseball123', 'football123', 'letmein123', 'monkey123',
            'sunshine123', 'iloveyou123', 'trustno1', 'hello123'
        }
        
    def check_length(self, password: str) -> Dict:
        length = len(password)
        score = 0
        feedback = []
        
        if length < 8:
            score = 0
            feedback.append("Password is too short (minimum 8 characters)")
        elif length < 12:
            score = 1
            feedback.append("Good length, but 12+ characters is recommended")
        else:
            score = 2
            feedback.append("Excellent length!")
            
        return {
            'score': score,
            'max_score': 2,
            'feedback': feedback,
            'passed': length >= 8
        }
    
    def check_character_types(self, password: str) -> Dict:
        has_lower = bool(re.search(r'[a-z]', password))
        has_upper = bool(re.search(r'[A-Z]', password))
        has_digit = bool(re.search(r'\d', password))
        has_special = bool(re.search(r'[!@#$%^&*()_+\-=\[\]{};:\'"\\|,.<>\/?]', password))
        
        score = sum([has_lower, has_upper, has_digit, has_special])
        feedback = []
        
        if not has_lower:
            feedback.append("Add lowercase letters")
        if not has_upper:
            feedback.append("Add uppercase letters")
        if not has_digit:
            feedback.append("Add numbers")
        if not has_special:
            feedback.append("Add special characters (!@#$%^&* etc.)")
            
        return {
            'score': score,
            'max_score': 4,
            'feedback': feedback,
            'passed': score >= 3,
            'details': {
                'lowercase': has_lower,
                'uppercase': has_upper,
                'numbers': has_digit,
                'special': has_special
            }
        }
    
    def check_patterns(self, password: str) -> Dict:
        score = 2
        feedback = []
        
        # Check for repeated characters (3+ in a row)
        if re.search(r'(.)\1{2,}', password):
            score -= 1
            feedback.append("Avoid repeated characters (aaa, 111)")
            
        # Check for sequential patterns
        sequences = [
            '0123456789', 'abcdefghijklmnopqrstuvwxyz',
            'qwertyuiop', 'asdfghjkl', 'zxcvbnm',
            'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'
        ]
        
        password_lower = password.lower()
        for seq in sequences:
            for i in range(len(seq) - 2):
                if seq[i:i+3] in password_lower:
                    score -= 1
                    feedback.append("Avoid sequential patterns (123, abc, qwerty)")
                    break
            if score < 2:
                break
                
        return {
            'score': max(0, score),
            'max_score': 2,
            'feedback': feedback,
            'passed': score >= 1
        }
    
    def check_common_passwords(self, password: str) -> Dict:
        if password.lower() in self.common_passwords:
            return {
                'score': 0,
                'max_score': 2,
                'feedback': ["This is a very common password"],
                'passed': False
            }
        
        # Check for common patterns with numbers appended
        base_password = re.sub(r'\d+$', '', password.lower())
        if base_password in self.common_passwords:
            return {
                'score': 1,
                'max_score': 2,
                'feedback': ["Common password with numbers appended"],
                'passed': False
            }
            
        return {
            'score': 2,
            'max_score': 2,
            'feedback': ["Not a common password"],
            'passed': True
        }
    
    def calculate_entropy(self, password: str) -> Dict:
        if not password:
            return {'bits': 0, 'strength': 'Very Weak'}
            
        charset_size = 0
        if re.search(r'[a-z]', password):
            charset_size += 26
        if re.search(r'[A-Z]', password):
            charset_size += 26
        if re.search(r'\d', password):
            charset_size += 10
        if re.search(r'[!@#$%^&*()_+\-=\[\]{};:\'"\\|,.<>\/?]', password):
            charset_size += 32
            
        entropy = len(password) * math.log2(charset_size) if charset_size > 0 else 0
        
        strength = "Very Weak"
        if entropy >= 60:
            strength = "Very Strong"
        elif entropy >= 50:
            strength = "Strong"
        elif entropy >= 35:
            strength = "Medium"
        elif entropy >= 25:
            strength = "Weak"
            
        return {
            'bits': round(entropy, 2),
            'strength': strength,
            'charset_size': charset_size
        }
    
    def check_pwned(self, password: str) -> Dict:
        """
        Check if password has been exposed in data breaches using HaveIBeenPwned API
        Uses k-anonymity model (sends only first 5 chars of SHA-1 hash)
        """
        try:
            sha1_hash = hashlib.sha1(password.encode('utf-8')).hexdigest().upper()
            prefix = sha1_hash[:5]
            suffix = sha1_hash[5:]
            
            url = f"https://api.pwnedpasswords.com/range/{prefix}"
            response = requests.get(url, timeout=5)
            response.raise_for_status()
            
            for line in response.text.splitlines():
                hash_suffix, count = line.split(':')
                if hash_suffix == suffix:
                    return {
                        'breached': True,
                        'count': int(count),
                        'message': f"Password found in {count} data breaches"
                    }
                    
            return {
                'breached': False,
                'count': 0,
                'message': "Password not found in known breaches"
            }
            
        except requests.RequestException:
            return {
                'breached': False,
                'count': 0,
                'message': "Unable to check breach status (API unavailable)"
            }
    
    def analyze_password(self, password: str) -> Dict:
        if not password:
            return {
                'overall_score': 0,
                'strength': 'Very Weak',
                'color': 'red',
                'checks': {},
                'suggestions': ['Enter a password to analyze']
            }
        
        checks = {
            'length': self.check_length(password),
            'character_types': self.check_character_types(password),
            'patterns': self.check_patterns(password),
            'common_passwords': self.check_common_passwords(password)
        }
        
        total_score = sum(check['score'] for check in checks.values())
        max_score = sum(check['max_score'] for check in checks.values())
        percentage = (total_score / max_score) * 100
        
        entropy = self.calculate_entropy(password)
        pwned = self.check_pwned(password)
        
        # Determine strength level
        if percentage >= 80:
            strength = 'Strong'
            color = 'green'
        elif percentage >= 60:
            strength = 'Medium'
            color = 'yellow'
        else:
            strength = 'Weak'
            color = 'red'
        
        # Collect all suggestions
        suggestions = []
        for check_name, check_data in checks.items():
            suggestions.extend(check_data['feedback'])
        
        if pwned['breached']:
            suggestions.append("This password has been compromised - choose a different one")
        
        return {
            'overall_score': percentage,
            'strength': strength,
            'color': color,
            'checks': checks,
            'entropy': entropy,
            'pwned': pwned,
            'suggestions': suggestions
        }

# Initialize the checker
checker = PasswordStrengthChecker()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/check', methods=['POST'])
def check_password():
    password = request.json.get('password', '')
    result = checker.analyze_password(password)
    return jsonify(result)

@app.route('/generate', methods=['GET'])
def generate_password():
    length = min(int(request.args.get('length', 16)), 32)
    
    # Generate a strong password
    alphabet = string.ascii_letters + string.digits + "!@#$%^&*()_+-="
    
    # Ensure at least one of each character type
    password = [
        secrets.choice(string.ascii_lowercase),
        secrets.choice(string.ascii_uppercase),
        secrets.choice(string.digits),
        secrets.choice("!@#$%^&*()_+-=")
    ]
    
    # Fill the rest with random choices
    password.extend(secrets.choice(alphabet) for _ in range(length - 4))
    
    # Shuffle the password
    secrets.SystemRandom().shuffle(password)
    
    return jsonify({
        'password': ''.join(password),
        'length': length
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)