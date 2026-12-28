/* ============================================
   TeamFlow - Main JavaScript
   ============================================

   Responsibilities:
   1. Initialize the website theme.
   2. Support Light Mode and Dark Mode.
   3. Remember the user's theme preference.
   4. Detect the operating system's theme.
   5. Synchronize theme changes across browser tabs.

   ============================================ */


/* ============================================
   1. DOM ELEMENTS
   ============================================ */

// Get the root HTML element.
// We use it to apply the selected theme globally.
const rootElement = document.documentElement;

// Get the theme toggle button from the HTML.
const themeToggleButton = document.querySelector(".theme-toggle");

// Get the icon inside the theme button.
const themeIcon = themeToggleButton?.querySelector("span");


/* ============================================
   2. THEME CONFIGURATION
   ============================================ */

// Define the available themes.
// Using constants prevents accidental spelling mistakes.
const THEMES = {
    LIGHT: "light",
    DARK: "dark"
};

// Key used to save the user's preference in localStorage.
const THEME_STORAGE_KEY = "teamflow-theme";

// Detect the theme preference of the user's operating system.
const systemThemePreference = window.matchMedia(
    "(prefers-color-scheme: dark)"
);


/* ============================================
   3. THEME STORAGE
   ============================================ */

// Read the saved theme preference from localStorage.
//
// localStorage keeps information even after the browser
// is closed and reopened.
//
// The try/catch prevents storage errors from breaking
// the rest of the application.
function getSavedTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

        // Accept only valid theme values.
        if (
            savedTheme === THEMES.LIGHT ||
            savedTheme === THEMES.DARK
        ) {
            return savedTheme;
        }

        return null;

    } catch (error) {
        console.warn("Unable to read saved theme:", error);
        return null;
    }
}


// Save the selected theme in localStorage.
function saveTheme(theme) {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);

    } catch (error) {
        console.warn("Unable to save theme preference:", error);
    }
}


/* ============================================
   4. APPLY THE SELECTED THEME
   ============================================ */

// Apply the selected theme to the entire website.
//
// The CSS uses [data-theme="dark"] to activate
// the dark theme variables.
function applyTheme(theme) {

    // Update the theme attribute on the HTML element.
    rootElement.setAttribute("data-theme", theme);

    // Update the theme button's appearance and accessibility.
    updateThemeButton(theme);
}


// Update the theme toggle button.
//
// When Dark Mode is active, the button displays a sun.
// When Light Mode is active, the button displays a moon.
function updateThemeButton(theme) {

    // Stop if the button or its icon doesn't exist.
    if (!themeToggleButton || !themeIcon) {
        return;
    }

    const isDarkMode = theme === THEMES.DARK;

    // Display the appropriate icon.
    themeIcon.textContent = isDarkMode ? "☀️" : "🌙";

    // Explain what will happen when the button is clicked.
    themeToggleButton.setAttribute(
        "aria-label",
        isDarkMode
            ? "Switch to light mode"
            : "Switch to dark mode"
    );

    // Communicate the current state to assistive technology.
    themeToggleButton.setAttribute(
        "aria-pressed",
        String(isDarkMode)
    );
}


/* ============================================
   5. INITIALIZE THE WEBSITE THEME
   ============================================ */

// Determine which theme should be active when
// the website first loads.
//
// Priority:
// 1. Previously saved user preference.
// 2. Operating system preference.
// 3. Light Mode as the fallback.
function initializeTheme() {

    const savedTheme = getSavedTheme();

    // Remember whether the user has manually selected a theme.
    hasUserThemePreference = savedTheme !== null;

    const initialTheme =
        savedTheme ||
        (
            systemThemePreference.matches
                ? THEMES.DARK
                : THEMES.LIGHT
        );

    applyTheme(initialTheme);
}


/* ============================================
   6. THEME TOGGLE INTERACTION
   ============================================ */

// Track whether the user has manually selected a theme.
let hasUserThemePreference = false;


// Switch between Light Mode and Dark Mode.
function toggleTheme() {

    // Check which theme is currently active.
    const currentTheme = rootElement.getAttribute("data-theme");

    // Select the opposite theme.
    const newTheme =
        currentTheme === THEMES.DARK
            ? THEMES.LIGHT
            : THEMES.DARK;

    // Apply the new theme.
    applyTheme(newTheme);

    // Remember that the user has chosen a preference.
    hasUserThemePreference = true;

    // Save the choice so it survives page refreshes.
    saveTheme(newTheme);
}


/* ============================================
   7. SYSTEM THEME DETECTION
   ============================================ */

// If the user hasn't manually selected a theme,
// follow changes to their operating system settings.
function handleSystemThemeChange(event) {

    // Don't override a manually saved preference.
    if (hasUserThemePreference) {
        return;
    }

    const systemTheme = event.matches
        ? THEMES.DARK
        : THEMES.LIGHT;

    applyTheme(systemTheme);
}


/* ============================================
   8. CROSS-TAB THEME SYNCHRONIZATION
   ============================================ */

// Listen for theme changes made in other TeamFlow tabs.
//
// The browser's storage event fires when another tab
// changes localStorage.
function handleStorageChange(event) {

    if (event.key !== THEME_STORAGE_KEY) {
        return;
    }

    // If the saved preference was removed,
    // return to the operating system preference.
    if (event.newValue === null) {

        hasUserThemePreference = false;

        const systemTheme = systemThemePreference.matches
            ? THEMES.DARK
            : THEMES.LIGHT;

        applyTheme(systemTheme);
        return;
    }

    // Accept only supported theme values.
    if (
        event.newValue === THEMES.LIGHT ||
        event.newValue === THEMES.DARK
    ) {
        hasUserThemePreference = true;
        applyTheme(event.newValue);
    }
}


/* ============================================
   9. EVENT LISTENERS
   ============================================ */

// Listen for clicks on the theme toggle button.
if (themeToggleButton) {
    themeToggleButton.addEventListener("click", toggleTheme);
}

// Listen for operating system theme changes.
systemThemePreference.addEventListener(
    "change",
    handleSystemThemeChange
);

// Listen for theme changes in other browser tabs.
window.addEventListener("storage", handleStorageChange);


/* ============================================
   10. START THE APPLICATION
   ============================================ */

// Initialize the theme when this script executes.
// The HTML uses defer, so the document is already parsed.
initializeTheme();
