const passwordInput = document.getElementById("password");
const copyBtn = document.getElementById("copyBtn");
const generateBtn = document.getElementById("generateBtn");

const lengthSlider = document.getElementById("length");
const lengthValue = document.getElementById("lengthValue");

const strengthText = document.getElementById("strengthText");
const strengthBar = document.getElementById("strengthBar");

const warning = document.getElementById("warning");

const uppercase = document.getElementById("uppercase");
const lowercase = document.getElementById("lowercase");
const numbers = document.getElementById("numbers");
const symbols = document.getElementById("symbols");


// Character sets
const CHARSETS = {
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    numbers: "0123456789",
    symbols: "!@#$%^&*"
};


// Get selected character sets
function getSelectedCharsets() {
    const selected = [];

    if (uppercase.checked) {
        selected.push(CHARSETS.uppercase);
    }

    if (lowercase.checked) {
        selected.push(CHARSETS.lowercase);
    }

    if (numbers.checked) {
        selected.push(CHARSETS.numbers);
    }

    if (symbols.checked) {
        selected.push(CHARSETS.symbols);
    }

    return selected;
}


// Secure random integer using crypto.getRandomValues()
function secureRandomInt(max) {
    if (max <= 0) {
        throw new Error("Maximum value must be greater than zero.");
    }

    const maxUint32 = 0xFFFFFFFF;

    // Rejection sampling prevents modulo bias.
    const limit = maxUint32 - (maxUint32 % max);

    const randomArray = new Uint32Array(1);

    let randomValue;

    do {
        crypto.getRandomValues(randomArray);
        randomValue = randomArray[0];
    } while (randomValue >= limit);

    return randomValue % max;
}


// Get a secure random character from a character set
function secureRandomCharacter(charset) {
    return charset[secureRandomInt(charset.length)];
}


// Shuffle password using Fisher-Yates + cryptographic randomness
function secureShuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = secureRandomInt(i + 1);

        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
}


// Generate password
function generatePassword() {
    const length = Number(lengthSlider.value);
    const selectedSets = getSelectedCharsets();

    // Prevent generation if no character type is selected
    if (selectedSets.length === 0) {
        passwordInput.value = "";
        warning.classList.add("show");

        generateBtn.disabled = true;

        updateStrength(0, 0);

        return;
    }

    warning.classList.remove("show");
    generateBtn.disabled = false;

    const passwordCharacters = [];

    // Guarantee at least one character from every selected category
    selectedSets.forEach(set => {
        passwordCharacters.push(
            secureRandomCharacter(set)
        );
    });

    // Create combined character pool
    const combinedPool = selectedSets.join("");

    // Fill remaining positions
    while (passwordCharacters.length < length) {
        passwordCharacters.push(
            secureRandomCharacter(combinedPool)
        );
    }

    // Securely shuffle the result
    secureShuffle(passwordCharacters);

    const password = passwordCharacters.join("");

    passwordInput.value = password;

    updateStrength(length, selectedSets.length);
}


// Update strength indicator
function updateStrength(length, variety) {
    if (length === 0 || variety === 0) {
        strengthText.textContent = "None";
        strengthText.style.color = "#ff5c6c";

        strengthBar.style.width = "0%";
        strengthBar.style.background = "#ff5c6c";

        return;
    }

    let score = 0;

    // Length score
    if (length >= 8) score += 1;
    if (length >= 12) score += 1;
    if (length >= 16) score += 1;
    if (length >= 24) score += 1;

    // Character variety score
    score += variety;

    if (score <= 3) {
        strengthText.textContent = "Weak";
        strengthText.style.color = "#ff5c6c";

        strengthBar.style.width = "33%";
        strengthBar.style.background = "#ff5c6c";

    } else if (score <= 5) {
        strengthText.textContent = "Medium";
        strengthText.style.color = "#ffb84d";

        strengthBar.style.width = "66%";
        strengthBar.style.background = "#ffb84d";

    } else {
        strengthText.textContent = "Strong";
        strengthText.style.color = "#35d07f";

        strengthBar.style.width = "100%";
        strengthBar.style.background = "#35d07f";
    }
}


// Update length display
lengthSlider.addEventListener("input", () => {
    lengthValue.textContent = lengthSlider.value;

    generatePassword();
});


// Checkbox changes
[
    uppercase,
    lowercase,
    numbers,
    symbols
].forEach(checkbox => {
    checkbox.addEventListener("change", () => {

        const selectedSets = getSelectedCharsets();

        if (selectedSets.length === 0) {
            warning.classList.add("show");
            generateBtn.disabled = true;

            passwordInput.value = "";

            updateStrength(0, 0);

            return;
        }

        warning.classList.remove("show");
        generateBtn.disabled = false;

        generatePassword();
    });
});


// Generate button
generateBtn.addEventListener("click", generatePassword);


// Copy password
copyBtn.addEventListener("click", async () => {
    const password = passwordInput.value;

    if (!password) {
        return;
    }

    try {
        await navigator.clipboard.writeText(password);

        copyBtn.textContent = "Copied!";

        setTimeout(() => {
            copyBtn.textContent = "Copy";
        }, 1500);

    } catch (error) {
        // Fallback for browsers where Clipboard API is unavailable
        passwordInput.select();
        document.execCommand("copy");

        copyBtn.textContent = "Copied!";

        setTimeout(() => {
            copyBtn.textContent = "Copy";
        }, 1500);
    }
});


// Generate initial password
generatePassword();