import './css/style.css'
import './css/index.css'


const video = document.querySelector(".hero-video");
video.playbackRate = 0.75;


const asciiLogo = document.querySelector(".ascii-logo");
const asciiPre = asciiLogo?.querySelector("pre");

if (asciiLogo && asciiPre) {
    const BASE_FONT_SIZE = 16;
    const MIN_FONT_SIZE = 6;

    const resizeObserver = new ResizeObserver(() => {
        asciiPre.style.setProperty(
            "--ascii-font-size",
            `${BASE_FONT_SIZE}px`
        );

        const availableWidth = asciiLogo.clientWidth;
        const requiredWidth = asciiPre.scrollWidth;

        if (requiredWidth > availableWidth) {
            const scale = availableWidth / requiredWidth;
            const fontSize = Math.max(
                MIN_FONT_SIZE,
                BASE_FONT_SIZE * scale - 1
            );

            asciiPre.style.setProperty(
                "--ascii-font-size",
                `${fontSize}px`
            );
        }
    });

    resizeObserver.observe(asciiLogo);
}



const terminalHeader = document.querySelector(".terminal-header");

if (asciiLogo && terminalHeader) {
    let startX = 0;
    let startY = 0;
    let initialX = 0;
    let initialY = 0;

    terminalHeader.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) {
            return;
        }

        startX = event.clientX;
        startY = event.clientY;

        initialX = parseFloat(
            asciiLogo.style.getPropertyValue("--window-x")
        ) || 0;

        initialY = parseFloat(
            asciiLogo.style.getPropertyValue("--window-y")
        ) || 0;

        terminalHeader.setPointerCapture(event.pointerId);
    });

    terminalHeader.addEventListener("pointermove", (event) => {
        if (!terminalHeader.hasPointerCapture(event.pointerId)) {
            return;
        }

        const x = initialX + event.clientX - startX;
        const y = initialY + event.clientY - startY;

        asciiLogo.style.setProperty("--window-x", `${x}px`);
        asciiLogo.style.setProperty("--window-y", `${y}px`);
    });

    const releasePointer = (event) => {
        if (terminalHeader.hasPointerCapture(event.pointerId)) {
            terminalHeader.releasePointerCapture(event.pointerId);
        }
    };

    terminalHeader.addEventListener("pointerup", releasePointer);
    terminalHeader.addEventListener("pointercancel", releasePointer);
}
