// Колекція за замовчуванням відповідно до початкового стану макета
const defaultColors = [
    { name: "YELLOWGREEN", type: "RGB", code: "154, 205, 50" },
    { name: "DARKCYAN", type: "RGBA", code: "0, 139, 139, 1" },
    { name: "ORANGERED", type: "HEX", code: "#FF4500" }
];

let colors = [];

function setCookie(name, value, hours) {
    const d = new Date();
    d.setTime(d.getTime() + (hours * 60 * 60 * 1000));
    const expires = "expires=" + d.toUTCString();
    document.cookie = name + "=" + encodeURIComponent(JSON.stringify(value)) + ";" + expires + ";path=/";
}

function getCookie(name) {
    const cname = name + "=";
    const decodedCookie = decodeURIComponent(document.cookie);
    const ca = decodedCookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i].trim();
        if (c.indexOf(cname) === 0) {
            return JSON.parse(c.substring(cname.length, c.length));
        }
    }
    return null;
}

function getContrastColor(type, code) {
    if (type === 'HEX' && code.toLowerCase() === '#ffffff') return '#000000';
    if (type === 'RGB' && code.replace(/\s/g, '') === '176,224,230') return '#000000'; // powderblue
    return '#ffffff';
}

function renderPalette() {
    const container = document.getElementById('paletteContainer');
    container.innerHTML = '';

    colors.forEach(color => {
        const card = document.createElement('div');
        card.className = 'color-card';

        let bgStyle = color.code;
        if (color.type === 'RGB') bgStyle = `rgb(${color.code})`;
        if (color.type === 'RGBA') bgStyle = `rgba(${color.code})`;

        card.style.backgroundColor = bgStyle;
        card.style.color = getContrastColor(color.type, color.code);

        card.innerHTML = `
            <div class="card-name">${color.name}</div>
            <div class="card-type">${color.type}</div>
            <div class="card-code">${color.code}</div>
        `;
        container.appendChild(card);
    });
}

window.addEventListener('DOMContentLoaded', () => {
    const savedColors = getCookie('color_collection');
    if (savedColors && Array.isArray(savedColors)) {
        colors = savedColors;
    } else {
        colors = defaultColors;
        setCookie('color_collection', colors, 3);
    }
    renderPalette();
});

document.getElementById('colorForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const nameInput = document.getElementById('colorName').value.trim();
    const typeInput = document.getElementById('colorType').value;
    const codeInput = document.getElementById('colorCode').value.trim();

    const errorName = document.getElementById('errorName');
    const errorCode = document.getElementById('errorCode');

    errorName.textContent = "";
    errorCode.textContent = "";

    let isValid = true;

    if (!nameInput) {
        errorName.textContent = "Color can only contain letters";
        isValid = false;
    } else if (!/^[a-zA-Z]+$/.test(nameInput)) {
        errorName.textContent = "Color can only contain letters";
        isValid = false;
    } else {
        const isDuplicate = colors.some(c => c.name.toLowerCase() === nameInput.toLowerCase());
        if (isDuplicate) {
            errorName.textContent = "Color name must be unique";
            isValid = false;
        }
    }

    if (!codeInput) {
        errorCode.textContent = "Code field is required";
        isValid = false;
    } else {
        if (typeInput === 'RGB') {
            const rgbRegex = /^(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})$/;
            const match = codeInput.match(rgbRegex);
            if (!match || parseInt(match[1]) > 255 || parseInt(match[2]) > 255 || parseInt(match[3]) > 255) {
                errorCode.innerHTML = "RGB code must match the pattern<br>[0-255], [0-255], [0-255]";
                isValid = false;
            }
        } else if (typeInput === 'RGBA') {
            const rgbaRegex = /^(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3}),\s*(0|1|0?\.\d+)$/;
            const match = codeInput.match(rgbaRegex);
            if (!match || parseInt(match[1]) > 255 || parseInt(match[2]) > 255 || parseInt(match[3]) > 255 || parseFloat(match[4]) > 1) {
                errorCode.innerHTML = "RGBA code must match the pattern<br>[0-255], [0-255], [0-255], [0-1]";
                isValid = false;
            }
        } else if (typeInput === 'HEX') {
            const hexRegex = /^#[0-9A-Fa-f]{6}$/;
            if (!hexRegex.test(codeInput)) {
                errorCode.textContent = "HEX code must match the pattern # and 6 hex letters/numbers";
                isValid = false;
            }
        }
    }

    if (isValid) {
        colors.push({
            name: nameInput.toUpperCase(),
            type: typeInput,
            code: codeInput
        });

        setCookie('color_collection', colors, 3);
        renderPalette();
        document.getElementById('colorForm').reset();
    }
});
