// Password Strength Checker - Frontend Logic

class PasswordCheckerApp {
    constructor() {
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        // Input elements
        this.passwordInput = document.getElementById('password');
        this.togglePasswordBtn = document.getElementById('toggle-password');
        
        // Strength indicator elements
        this.strengthSection = document.getElementById('strength-section');
        this.strengthText = document.getElementById('strength-text');
        this.strengthBar = document.getElementById('strength-bar');
        this.checksList = document.getElementById('checks-list');
        this.suggestionsList = document.getElementById('suggestions-list');
        this.entropyValue = document.getElementById('entropy-value');
        this.breachStatus = document.getElementById('breach-status');
        
        // Generator elements
        this.lengthInput = document.getElementById('password-length');
        this.generateBtn = document.getElementById('generate-btn');
        this.copyBtn = document.getElementById('copy-btn');
        this.generatedPassword = document.getElementById('generated-password');
        this.generatedResult = document.getElementById('generated-result');
        
        // State
        this.debounceTimer = null;
    }

    bindEvents() {
        // Password input events
        this.passwordInput.addEventListener('input', () => this.handlePasswordInput());
        this.togglePasswordBtn.addEventListener('click', () => this.togglePasswordVisibility());
        
        // Theme toggle removed
        
        // Generator events
        this.generateBtn.addEventListener('click', () => this.generatePassword());
        this.copyBtn.addEventListener('click', () => this.copyGeneratedPassword());
        this.lengthInput.addEventListener('input', () => this.validateLength());
        
        // Prevent form submission
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.target === this.passwordInput) {
                e.preventDefault();
            }
        });
    }

    handlePasswordInput() {
        const password = this.passwordInput.value;
        
        // Clear previous timer
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
        }
        
        // Debounce API calls
        this.debounceTimer = setTimeout(() => {
            if (password.length > 0) {
                this.analyzePassword(password);
            } else {
                this.hideStrengthSection();
            }
        }, 300);
    }

    async analyzePassword(password) {
        try {
            const response = await fetch('/check', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ password })
            });
            
            const result = await response.json();
            this.displayResults(result);
        } catch (error) {
            console.error('Error analyzing password:', error);
            this.showError('Unable to analyze password. Please try again.');
        }
    }

    displayResults(result) {
        this.strengthSection.classList.remove('hidden');
        this.strengthSection.classList.add('fade-in');
        
        // Update strength indicator
        this.strengthText.textContent = result.strength;
        this.strengthText.className = `text-sm font-semibold text-${result.color}-600`;
        this.strengthBar.style.width = `${result.overall_score}%`;
        this.strengthBar.className = `h-3 rounded-full transition-all duration-300 strength-${result.strength.toLowerCase()}`;
        
        // Update checks
        this.updateChecksList(result.checks);
        
        // Update suggestions
        this.updateSuggestionsList(result.suggestions);
        
        // Update advanced info
        this.entropyValue.textContent = `${result.entropy.bits} bits (${result.entropy.strength})`;
        this.updateBreachStatus(result.pwned);
    }

    updateChecksList(checks) {
        this.checksList.innerHTML = '';
        
        const checkItems = [
            { key: 'length', name: 'Length', icon: 'fa-ruler' },
            { key: 'character_types', name: 'Character Types', icon: 'fa-keyboard' },
            { key: 'patterns', name: 'Patterns', icon: 'fa-search' },
            { key: 'common_passwords', name: 'Common Passwords', icon: 'fa-ban' }
        ];
        
        checkItems.forEach(({ key, name, icon }) => {
            const check = checks[key];
            const passed = check.passed;
            const percentage = (check.score / check.max_score) * 100;
            
            const div = document.createElement('div');
            div.className = `flex items-center justify-between p-2 rounded-md ${
                passed ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'
            }`;
            
            div.innerHTML = `
                <div class="flex items-center">
                    <i class="fas ${icon} ${passed ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'} mr-2"></i>
                    <span class="text-sm ${passed ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}">${name}</span>
                </div>
                <div class="text-sm font-medium ${passed ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}">
                    ${check.score}/${check.max_score}
                </div>
            `;
            
            this.checksList.appendChild(div);
        });
    }

    updateSuggestionsList(suggestions) {
        this.suggestionsList.innerHTML = '';
        
        if (suggestions.length === 0) {
            const div = document.createElement('div');
            div.className = 'text-sm text-green-600 dark:text-green-400';
            div.innerHTML = '<i class="fas fa-check-circle mr-1"></i> Excellent password!';
            this.suggestionsList.appendChild(div);
            return;
        }
        
        suggestions.forEach(suggestion => {
            const div = document.createElement('div');
            div.className = 'flex items-start text-sm text-amber-600 dark:text-amber-400';
            div.innerHTML = `
                <i class="fas fa-lightbulb mr-2 mt-0.5 flex-shrink-0"></i>
                <span>${suggestion}</span>
            `;
            this.suggestionsList.appendChild(div);
        });
    }

    updateBreachStatus(pwned) {
        const statusClass = pwned.breached ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400';
        const icon = pwned.breached ? 'fa-exclamation-triangle' : 'fa-shield-alt';
        
        this.breachStatus.innerHTML = `
            <i class="fas ${icon} mr-1"></i>
            <span class="${statusClass}">${pwned.message}</span>
        `;
    }

    hideStrengthSection() {
        this.strengthSection.classList.add('hidden');
    }

    showError(message) {
        this.checksList.innerHTML = `
            <div class="text-red-600 dark:text-red-400 text-sm">
                <i class="fas fa-exclamation-circle mr-1"></i>
                ${message}
            </div>
        `;
    }

    togglePasswordVisibility() {
        const type = this.passwordInput.type === 'password' ? 'text' : 'password';
        this.passwordInput.type = type;
        
        const icon = this.togglePasswordBtn.querySelector('i');
        icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
    }

    async generatePassword() {
        const length = parseInt(this.lengthInput.value);
        
        try {
            const response = await fetch(`/generate?length=${length}`);
            const result = await response.json();
            
            this.generatedResult.value = result.password;
            this.generatedPassword.classList.remove('hidden');
            this.copyBtn.classList.remove('hidden');
            
            // Auto-analyze the generated password
            this.passwordInput.value = result.password;
            this.handlePasswordInput();
            
        } catch (error) {
            console.error('Error generating password:', error);
            this.showError('Unable to generate password. Please try again.');
        }
    }

    async copyGeneratedPassword() {
        try {
            await navigator.clipboard.writeText(this.generatedResult.value);
            
            // Show success feedback
            const originalText = this.copyBtn.innerHTML;
            this.copyBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Copied!';
            this.copyBtn.classList.add('bg-green-600', 'hover:bg-green-700');
            
            setTimeout(() => {
                this.copyBtn.innerHTML = originalText;
                this.copyBtn.classList.remove('bg-green-600', 'hover:bg-green-700');
            }, 2000);
            
        } catch (error) {
            console.error('Error copying to clipboard:', error);
            // Fallback for older browsers
            this.generatedResult.select();
            document.execCommand('copy');
        }
    }

    validateLength() {
        const length = parseInt(this.lengthInput.value);
        if (length < 8) {
            this.lengthInput.value = 8;
        } else if (length > 32) {
            this.lengthInput.value = 32;
        }
    }

    // Theme management removed

    // Utility methods
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PasswordCheckerApp();
});

// Handle browser back/forward cache
document.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        // Clear password fields on back/forward navigation
        const passwordInput = document.getElementById('password');
        const generatedResult = document.getElementById('generated-result');
        
        if (passwordInput) passwordInput.value = '';
        if (generatedResult) generatedResult.value = '';
    }
});