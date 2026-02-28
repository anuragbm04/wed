document.addEventListener("contextmenu", function(e) {
        // Disables right-click menu
        e.preventDefault();
    }, false);

     document.addEventListener("keydown", function(e) {
        // Check for Ctrl (Windows/Linux) or Cmd (Mac)
        const isCtrlOrCmd = e.ctrlKey || e.metaKey;
        
        // Check for Shift
        const isShift = e.shiftKey;
        
        // Check for Alt/Option (for Mac shortcuts)
        const isAlt = e.altKey;

        // --- Standard Dev Tools Shortcuts ---

        // F12
        if (e.keyCode === 123) {
            e.preventDefault();
        }
        
        // Ctrl/Cmd + Shift + I (keyCode 73)
        if (isCtrlOrCmd && isShift && e.keyCode === 73) {
            e.preventDefault();
        }

        // Ctrl/Cmd + Shift + C (keyCode 67)
        if (isCtrlOrCmd && isShift && e.keyCode === 67) {
            e.preventDefault();
        }
        
        // Ctrl/Cmd + Shift + J (keyCode 74)
        if (isCtrlOrCmd && isShift && e.keyCode === 74) {
            e.preventDefault();
        }

        // Ctrl/Cmd + U (keyCode 85)
        if (isCtrlOrCmd && e.keyCode === 85) {
            e.preventDefault();
        }

        // --- Mac-specific Option Key Shortcuts ---

        // Cmd + Option + I (Inspect)
        if (e.metaKey && isAlt && e.keyCode === 73) {
            e.preventDefault();
        }

        // Cmd + Option + J (Console)
        if (e.metaKey && isAlt && e.keyCode === 74) {
            e.preventDefault();
        }

        // Cmd + Option + U (View Source)
        if (e.metaKey && isAlt && e.keyCode === 85) {
            e.preventDefault();
        }
    }, false);